package handlers

import (
    "net/http"
    "strconv"
    "strings"

    "github.com/gin-gonic/gin"
    "github.com/PthuyBlog-Hub/blog-api/internal/database"
    "github.com/PthuyBlog-Hub/blog-api/internal/dto"
    "github.com/PthuyBlog-Hub/blog-api/internal/models"
    "github.com/PthuyBlog-Hub/blog-api/internal/utils"
)

type TagHandler struct{}

func NewTagHandler() *TagHandler {
    return &TagHandler{}
}

// CreateTag godoc
// @Summary      Create a new tag
// @Tags         tags
// @Security     BearerAuth
// @Accept       json
// @Produce      json
// @Param        body body dto.CreateTagRequest true "Tag information"
// @Success      201 {object} dto.TagResponse
// @Failure      400 {object} map[string]string
// @Failure      409 {object} map[string]string
// @Router       /tags [post]
func (h *TagHandler) CreateTag(c *gin.Context) {
    var req dto.CreateTagRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    name := strings.TrimSpace(req.Name)
    slug := utils.GenerateSlug(name)

    var existing models.Tag
    if err := database.DB.Where("slug = ? OR LOWER(name) = LOWER(?)", slug, name).First(&existing).Error; err == nil {
        c.JSON(http.StatusConflict, gin.H{"error": "Tag đã tồn tại"})
        return
    }

    tag := models.Tag{
        Name: name,
        Slug: slug,
    }

    if err := database.DB.Create(&tag).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể tạo tag"})
        return
    }

    c.JSON(http.StatusCreated, dto.TagResponse{
        ID:   tag.ID,
        Name: tag.Name,
        Slug: tag.Slug,
    })
}

// GetTags godoc
// @Summary      Get list of tags
// @Tags         tags
// @Produce      json
// @Success      200 {array} dto.TagResponse
// @Router       /tags [get]
func (h *TagHandler) GetTags(c *gin.Context) {
    var tags []models.Tag
    database.DB.Order("name ASC").Find(&tags)

    result := make([]dto.TagResponse, len(tags))
    for i, t := range tags {
        result[i] = dto.TagResponse{ID: t.ID, Name: t.Name, Slug: t.Slug}
    }

    c.JSON(http.StatusOK, result)
}

// DeleteTag godoc
// @Summary      Delete a tag
// @Tags         tags
// @Security     BearerAuth
// @Produce      json
// @Param        id path int true "Tag ID"
// @Success      200 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /tags/{id} [delete]
func (h *TagHandler) DeleteTag(c *gin.Context) {
    id, err := strconv.ParseUint(c.Param("id"), 10, 64)
    if err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": "ID tag không hợp lệ"})
        return
    }

    var tag models.Tag
    if err := database.DB.First(&tag, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Tag không tồn tại"})
        return
    }

    // Xóa quan hệ post_tags trước
    database.DB.Model(&tag).Association("Posts").Clear()
    if err := database.DB.Delete(&tag).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể xóa tag"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Xóa tag thành công"})
}