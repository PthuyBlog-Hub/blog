package handlers

import (
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/PthuyBlog-Hub/blog-api/internal/services"
)

type UploadHandler struct {
    cloudinary *services.CloudinaryService
}

func NewUploadHandler(cloudinary *services.CloudinaryService) *UploadHandler {
    return &UploadHandler{cloudinary: cloudinary}
}

// UploadImage godoc
// @Summary      Upload ảnh lên Cloudinary
// @Tags         upload
// @Security     BearerAuth
// @Accept       multipart/form-data
// @Produce      json
// @Param        file    formData file   true "File ảnh (jpg, png, webp)"
// @Param        folder  formData string false "Folder trên Cloudinary" default(general)
// @Success      200 {object} map[string]string
// @Failure      400 {object} map[string]string
// @Failure      500 {object} map[string]string
// @Router       /upload [post]
func (h *UploadHandler) UploadImage(c *gin.Context) {
    fileHeader, err := c.FormFile("file")
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng chọn file ảnh"})
        return
    }

    // Validate file type
    allowedTypes := map[string]bool{
        "image/jpeg": true,
        "image/png":  true,
        "image/webp": true,
        "image/gif":  true,
    }
    if !allowedTypes[fileHeader.Header.Get("Content-Type")] {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Chỉ chấp nhận file jpg, png, webp, gif"})
        return
    }

    // Validate file size (max 5MB)
    if fileHeader.Size > 5*1024*1024 {
        c.JSON(http.StatusBadRequest, gin.H{"error": "File không được vượt quá 5MB"})
        return
    }

    file, err := fileHeader.Open()
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể đọc file"})
        return
    }
    defer file.Close()

    folder := c.DefaultPostForm("folder", "general")
    url, publicID, err := h.cloudinary.UploadImage(file, folder)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{
        "url":       url,
        "public_id": publicID,
        "message":   "Upload thành công",
    })
}

// DeleteImage godoc
// @Summary      Xóa ảnh trên Cloudinary
// @Tags         upload
// @Security     BearerAuth
// @Accept       json
// @Produce      json
// @Param        body body map[string]string true "Public ID của ảnh"
// @Success      200 {object} map[string]string
// @Failure      400 {object} map[string]string
// @Router       /upload [delete]
func (h *UploadHandler) DeleteImage(c *gin.Context) {
    var body struct {
        PublicID string `json:"public_id" binding:"required"`
    }
    if err := c.ShouldBindJSON(&body); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "Thiếu public_id"})
        return
    }

    if err := h.cloudinary.DeleteImage(body.PublicID); err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể xóa ảnh"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Xóa ảnh thành công"})
}