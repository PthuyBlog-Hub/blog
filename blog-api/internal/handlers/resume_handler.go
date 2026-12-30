package handlers

import (
	"bytes"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/PthuyBlog-Hub/blog-api/internal/database"
	"github.com/PthuyBlog-Hub/blog-api/internal/dto"
	"github.com/PthuyBlog-Hub/blog-api/internal/models"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

const MaxResumeFileSize int64 = 5 * 1024 * 1024 // 5MB

type ResumeHandler struct{}

func NewResumeHandler() *ResumeHandler {
	return &ResumeHandler{}
}

// GetActiveResume godoc
// @Summary      Lấy metadata của CV đang Public (duy nhất 1 bản)
// @Tags         resume
// @Produce      json
// @Success      200 {object} dto.ResumeResponse
// @Failure      404 {object} map[string]string
// @Router       /resume/active [get]
func (h *ResumeHandler) GetActiveResume(c *gin.Context) {
	var resume models.Resume
	if err := database.DB.Omit("file_data").Where("is_public = ?", true).First(&resume).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Chưa có CV nào được công khai"})
		return
	}

	c.JSON(http.StatusOK, toResumeResponse(resume))
}

// DownloadActiveResume godoc
// @Summary      Tải xuống (hoặc xem inline) file PDF của CV đang Public
// @Tags         resume
// @Produce      application/pdf
// @Param        inline query string false "Truyền inline=1 để xem trực tiếp trên trình duyệt"
// @Success      200 {file} binary
// @Failure      404 {object} map[string]string
// @Router       /resume/active/file [get]
func (h *ResumeHandler) DownloadActiveResume(c *gin.Context) {
	var resume models.Resume
	if err := database.DB.Where("is_public = ?", true).First(&resume).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Chưa có CV nào được công khai"})
		return
	}

	// Best-effort increment download counter without failing the download
	_ = database.DB.Model(&models.Resume{}).
		Where("id = ?", resume.ID).
		UpdateColumn("download_count", gorm.Expr("download_count + 1")).Error

	servePDFResponse(c, resume, c.Query("inline") == "1")
}

// GetResumes godoc
// @Summary      Lấy danh sách tất cả phiên bản CV (Admin)
// @Tags         resume
// @Security     BearerAuth
// @Produce      json
// @Success      200 {array} dto.ResumeResponse
// @Router       /resumes [get]
func (h *ResumeHandler) GetResumes(c *gin.Context) {
	var resumes []models.Resume
	if err := database.DB.Omit("file_data").
		Order("is_public DESC, created_at DESC").
		Find(&resumes).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tải danh sách CV"})
		return
	}

	result := make([]dto.ResumeResponse, len(resumes))
	for i, r := range resumes {
		result[i] = toResumeResponse(r)
	}

	c.JSON(http.StatusOK, result)
}

// DownloadResumeByID godoc
// @Summary      Admin tải xuống hoặc xem một bản CV bất kỳ theo ID
// @Tags         resume
// @Security     BearerAuth
// @Produce      application/pdf
// @Param        id     path  int    true  "Resume ID"
// @Param        inline query string false "Truyền inline=1 để xem trực tiếp"
// @Success      200 {file} binary
// @Failure      400 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /resumes/{id}/file [get]
func (h *ResumeHandler) DownloadResumeByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID CV không hợp lệ"})
		return
	}

	var resume models.Resume
	if err := database.DB.First(&resume, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "CV không tồn tại"})
		return
	}

	servePDFResponse(c, resume, c.Query("inline") == "1")
}

// UploadResume godoc
// @Summary      Upload phiên bản CV mới (PDF)
// @Tags         resume
// @Security     BearerAuth
// @Accept       multipart/form-data
// @Produce      json
// @Param        file      formData file   true  "File CV định dạng PDF (tối đa 5MB)"
// @Param        title     formData string false "Tiêu đề gợi nhớ"
// @Param        is_public formData bool   false "Công khai ngay sau khi tải lên"
// @Success      201 {object} dto.ResumeResponse
// @Failure      400 {object} map[string]string
// @Router       /resumes [post]
func (h *ResumeHandler) UploadResume(c *gin.Context) {
	fileHeader, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng chọn file CV (PDF)"})
		return
	}

	if fileHeader.Size <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File CV rỗng"})
		return
	}

	if fileHeader.Size > MaxResumeFileSize {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File CV không được vượt quá 5MB"})
		return
	}

	file, err := fileHeader.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể đọc file"})
		return
	}
	defer file.Close()

	// Read up to MaxResumeFileSize + 1 bytes to guard against spoofed Content-Length
	data, err := io.ReadAll(io.LimitReader(file, MaxResumeFileSize+1))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể đọc nội dung file"})
		return
	}

	if err := validatePDFFile(fileHeader.Filename, data); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	safeFileName := sanitizePDFFileName(fileHeader.Filename)
	title := strings.TrimSpace(c.PostForm("title"))
	if title == "" {
		title = strings.TrimSuffix(safeFileName, filepath.Ext(safeFileName))
	}

	isPublic := strings.EqualFold(strings.TrimSpace(c.PostForm("is_public")), "true")

	resume := models.Resume{
		Title:    title,
		FileName: safeFileName,
		MimeType: "application/pdf",
		FileSize: int64(len(data)),
		FileData: data,
		IsPublic: isPublic,
	}

	err = database.DB.Transaction(func(tx *gorm.DB) error {
		if isPublic {
			if err := tx.Model(&models.Resume{}).
				Where("is_public = ?", true).
				Update("is_public", false).Error; err != nil {
				return err
			}
		}
		return tx.Create(&resume).Error
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu CV"})
		return
	}

	c.JSON(http.StatusCreated, toResumeResponse(resume))
}

// ToggleResumePublic godoc
// @Summary      Bật/tắt chế độ Public cho 1 bản CV (chỉ tối đa 1 bản Public tại một thời điểm)
// @Tags         resume
// @Security     BearerAuth
// @Accept       json
// @Produce      json
// @Param        id   path int                           true "Resume ID"
// @Param        body body dto.ToggleResumePublicRequest true "Trạng thái Public"
// @Success      200 {object} dto.ResumeResponse
// @Failure      400 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /resumes/{id}/public [patch]
func (h *ResumeHandler) ToggleResumePublic(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID CV không hợp lệ"})
		return
	}

	var req dto.ToggleResumePublicRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Thiếu trường is_public (true/false)"})
		return
	}

	var resume models.Resume
	err = database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Omit("file_data").First(&resume, id).Error; err != nil {
			return err
		}

		if *req.IsPublic {
			if err := tx.Model(&models.Resume{}).
				Where("is_public = ? AND id <> ?", true, resume.ID).
				Update("is_public", false).Error; err != nil {
				return err
			}
		}

		if err := tx.Model(&models.Resume{}).
			Where("id = ?", resume.ID).
			Update("is_public", *req.IsPublic).Error; err != nil {
			return err
		}

		return tx.Omit("file_data").First(&resume, resume.ID).Error
	})
	if err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "CV không tồn tại"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật trạng thái công khai của CV"})
		return
	}

	c.JSON(http.StatusOK, toResumeResponse(resume))
}

// UpdateResume godoc
// @Summary      Cập nhật tên hiển thị (và tên file nếu có) của CV
// @Tags         resume
// @Security     BearerAuth
// @Accept       json
// @Produce      json
// @Param        id   path int                     true "Resume ID"
// @Param        body body dto.UpdateResumeRequest true "Thông tin cập nhật CV"
// @Success      200 {object} dto.ResumeResponse
// @Failure      400 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /resumes/{id} [patch]
func (h *ResumeHandler) UpdateResume(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID CV không hợp lệ"})
		return
	}

	var req dto.UpdateResumeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng nhập tên phiên bản CV"})
		return
	}

	title := strings.TrimSpace(req.Title)
	if title == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên phiên bản CV không được để trống"})
		return
	}
	if len([]rune(title)) > 150 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Tên phiên bản CV tối đa 150 ký tự"})
		return
	}

	var resume models.Resume
	if err := database.DB.Omit("file_data").First(&resume, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "CV không tồn tại"})
		return
	}

	updates := map[string]interface{}{
		"title": title,
	}
	if strings.TrimSpace(req.FileName) != "" {
		updates["file_name"] = sanitizePDFFileName(req.FileName)
	}

	if err := database.DB.Model(&models.Resume{}).Where("id = ?", resume.ID).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể cập nhật tên CV"})
		return
	}

	if err := database.DB.Omit("file_data").First(&resume, resume.ID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tải lại thông tin CV"})
		return
	}

	c.JSON(http.StatusOK, toResumeResponse(resume))
}

// DeleteResume godoc
// @Summary      Xóa phiên bản CV
// @Tags         resume
// @Security     BearerAuth
// @Produce      json
// @Param        id path int true "Resume ID"
// @Success      200 {object} map[string]string
// @Failure      400 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /resumes/{id} [delete]
func (h *ResumeHandler) DeleteResume(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "ID CV không hợp lệ"})
		return
	}

	var resume models.Resume
	if err := database.DB.Omit("file_data").First(&resume, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "CV không tồn tại"})
		return
	}

	if err := database.DB.Delete(&resume).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể xóa CV"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Xóa CV thành công"})
}

func validatePDFFile(fileName string, data []byte) error {
	if int64(len(data)) == 0 {
		return fmt.Errorf("file CV rỗng")
	}
	if int64(len(data)) > MaxResumeFileSize {
		return fmt.Errorf("file CV không được vượt quá 5MB")
	}
	if !strings.EqualFold(filepath.Ext(strings.TrimSpace(fileName)), ".pdf") {
		return fmt.Errorf("chỉ chấp nhận file định dạng .pdf")
	}
	if !bytes.HasPrefix(data, []byte("%PDF-")) {
		return fmt.Errorf("nội dung file không phải PDF hợp lệ")
	}
	return nil
}

func sanitizePDFFileName(raw string) string {
	name := filepath.Base(strings.TrimSpace(raw))
	if name == "" || name == "." || name == "/" || name == `\` {
		return "resume.pdf"
	}

	var b strings.Builder
	for _, r := range name {
		if r < 32 || r == '"' || r == '\\' || r == '/' || r == ';' {
			continue
		}
		b.WriteRune(r)
	}
	clean := strings.TrimSpace(b.String())
	if clean == "" || clean == "." {
		return "resume.pdf"
	}
	if !strings.EqualFold(filepath.Ext(clean), ".pdf") {
		clean += ".pdf"
	}
	return clean
}

func servePDFResponse(c *gin.Context, resume models.Resume, inline bool) {
	disposition := "attachment"
	if inline {
		disposition = "inline"
	}
	fileName := sanitizePDFFileName(resume.FileName)
	asciiFallback := toASCIIFileName(fileName)
	encoded := url.PathEscape(fileName)

	c.Header("Content-Disposition", fmt.Sprintf(`%s; filename="%s"; filename*=UTF-8''%s`, disposition, asciiFallback, encoded))
	c.Header("X-Content-Type-Options", "nosniff")
	c.Header("Cache-Control", "no-store")
	c.Data(http.StatusOK, "application/pdf", resume.FileData)
}

func toASCIIFileName(name string) string {
	var b strings.Builder
	for _, r := range name {
		if r >= 32 && r <= 126 && r != '"' && r != '\\' && r != ';' {
			b.WriteRune(r)
		} else if r == ' ' {
			b.WriteByte(' ')
		} else {
			b.WriteByte('_')
		}
	}
	out := strings.TrimSpace(b.String())
	if out == "" || !strings.EqualFold(filepath.Ext(out), ".pdf") {
		return "resume.pdf"
	}
	return out
}

func toResumeResponse(r models.Resume) dto.ResumeResponse {
	return dto.ResumeResponse{
		ID:            r.ID,
		Title:         r.Title,
		FileName:      r.FileName,
		MimeType:      r.MimeType,
		FileSize:      r.FileSize,
		IsPublic:      r.IsPublic,
		DownloadCount: r.DownloadCount,
		CreatedAt:     r.CreatedAt,
		UpdatedAt:     r.UpdatedAt,
	}
}
