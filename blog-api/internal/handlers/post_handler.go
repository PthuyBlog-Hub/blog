package handlers

import (
	"net/http"
	"math"
	"time"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/PthuyBlog-Hub/blog-api/internal/utils"
	"github.com/PthuyBlog-Hub/blog-api/internal/database"
	"github.com/PthuyBlog-Hub/blog-api/internal/dto"
	"github.com/PthuyBlog-Hub/blog-api/internal/models"
)

type PostHandler struct {}

func NewPostHandler() *PostHandler {
	return &PostHandler{}
}

// CreatePost godoc
// @Summary      Create a new post
// @Tags         posts
// @Accept       json
// @Produce      json
// @Param        body body dto.CreatePostRequest true "Post information"
// @Success      201 {object} dto.PostResponse
// @Failure      400 {object} map[string]string
// @Failure      401 {object} map[string]string
// @Router       /posts [post]
func (h *PostHandler) CreatePost(c *gin.Context) {
	var req dto.CreatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.GetUint("userID")

	slug := generateUniqueSlug(req.Title, 0)

	post := models.Post{
		Title:     req.Title,
		Content:   req.Content,
		Thumbnail: req.Thumbnail,
		Status:    req.Status,
		Slug:      slug,
		AuthorID:  userID,
	}

	if post.Status == "" {
		post.Status = models.StatusDraft
	}
	if post.Status == models.StatusPublished {
		now := time.Now()
		post.PublishedAt = &now
	}

	if len(req.TagIDs) > 0 {
		var tags []models.Tag
		database.DB.Where("id IN ?", req.TagIDs).Find(&tags)
		post.Tags = tags
	}

	if err := database.DB.Create(&post).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot create post"})
		return
	}

	database.DB.Preload("Author").Preload("Tags").First(&post, post.ID)
	c.JSON(http.StatusCreated, toPostResponse(post))
}

// GetPosts godoc
// @Summary      Get list of posts with pagination
// @Tags         posts
// @Accept       json
// @Produce      json
// @Param        page query int false "Page number"
// @Param        limit query int false "Items per page"
// @Success      200 {object} dto.PostListResponse
// @Failure      400 {object} map[string]string
// @Router       /posts [get]
func (h *PostHandler) GetPosts(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	status := c.Query("status")
	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 10
	}

	offset := (page - 1) * limit
	query := database.DB.Model(&models.Post{})

	_, isAuth := c.Get("userID")
	if !isAuth {
		query = query.Where("status = ?", models.StatusPublished)
	} else if status != ""{
		query = query.Where("status = ?", status)
	}
	if search != ""	{
		query = query.Where("title ILIKE ?", "%"+search+"%")
	}

	var total int64
	query.Count(&total)

	var posts []models.Post
	query.Preload("Author").Preload("Tags").
		Order("created_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&posts)

	result := make([]dto.PostResponse, len(posts))
	for i, p := range posts {
		result[i] = toPostResponse(p)
	}

	c.JSON(http.StatusOK, dto.PostListResponse{
		Data: result,
		Total: total,
		Page: page,
		Limit: limit,
		TotalPages: int(math.Ceil(float64(total)/float64(limit))),
	})
}

// GetPostbySlug godoc
// @Summary      Get post details by slug
// @Tags         posts
// @Accept       json
// @Produce      json
// @Param        id path string true "Post Slug"
// @Success      200 {object} dto.PostResponse
// @Failure      404 {object} map[string]string
// @Router       /posts/{id} [get]
func (h *PostHandler) GetPostbySlug(c *gin.Context) {
	param := c.Param("slug")
	query := database.DB.Preload("Author").Preload("Tags")

	if id, err := strconv.ParseUint(param, 10, 64); err == nil {
		query = query.Where("id = ? OR slug = ?", id, param)
	} else {
		query = query.Where("slug = ?", param)
	}

	_, isAuth := c.Get("userID")
	if !isAuth {
		query = query.Where("status = ?", models.StatusPublished)
	}

	var post models.Post
	if err := query.First(&post).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}
	c.JSON(http.StatusOK, toPostResponse(post))
}

// UpdatePost godoc
// @Summary      Update a post
// @Tags         posts
// @Accept       json
// @Produce      json
// @Param        id path int true "Post ID"
// @Param        body body dto.UpdatePostRequest true "Updated post information"
// @Success      200 {object} dto.PostResponse
// @Failure      400 {object} map[string]string
// @Failure      401 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /posts/{id} [put]
func (h *PostHandler) UpdatePost(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid post ID"})
		return
	}
	userID := c.GetUint("userID")

	var post models.Post
	if err := database.DB.First(&post, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}
	if post.AuthorID != userID {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "You are not the author of this post"})
		return
	}

	var req dto.UpdatePostRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Title != "" && req.Title != post.Title {
		post.Title = req.Title
		post.Slug = generateUniqueSlug(req.Title, post.ID)
	}

	if req.Content != "" {
		post.Content = req.Content
	}
	if req.Thumbnail != nil {
		post.Thumbnail = *req.Thumbnail
	}
	if req.Status != "" {
		if req.Status == models.StatusPublished && post.PublishedAt == nil {
			now := time.Now()
			post.PublishedAt = &now
		}
		post.Status = req.Status
	}

	if err := database.DB.Save(&post).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot update post"})
		return
	}

	if req.TagIDs != nil {
		if len(*req.TagIDs) == 0 {
			database.DB.Model(&post).Association("Tags").Clear()
		} else {
			var tags []models.Tag
			database.DB.Where("id IN ?", *req.TagIDs).Find(&tags)
			database.DB.Model(&post).Association("Tags").Replace(&tags)
		}
	}

	database.DB.Preload("Author").Preload("Tags").First(&post, post.ID)
	c.JSON(http.StatusOK, toPostResponse(post))
}

// DeletePost godoc
// @Summary      Delete a post
// @Tags         posts
// @Accept       json
// @Produce      json
// @Param        id path int true "Post ID"
// @Success      204 "No Content"
// @Failure      401 {object} map[string]string
// @Failure      404 {object} map[string]string
// @Router       /posts/{id} [delete]
func (h *PostHandler) DeletePost(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid post ID"})
		return
	}
	userID := c.GetUint("userID")

	var post models.Post
	if err := database.DB.First(&post, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	if post.AuthorID != userID {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "You are not the author of this post"})
		return
	}

	if err := database.DB.Delete(&post).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot delete post"})
		return
	}
	c.Status(http.StatusNoContent)
}

func generateUniqueSlug(title string, excludeID uint) string {
	baseSlug := utils.GenerateSlug(title)
	slug := baseSlug

	for suffix := 2; ; suffix++ {
		var count int64
		q := database.DB.Unscoped().Model(&models.Post{}).Where("slug = ?", slug)
		if excludeID > 0 {
			q = q.Where("id <> ?", excludeID)
		}
		q.Count(&count)
		if count == 0 {
			return slug
		}
		slug = baseSlug + "-" + strconv.Itoa(suffix)
	}
}

// Helper: convert model → DTO
func toPostResponse(p models.Post) dto.PostResponse {
    tags := make([]dto.TagResponse, len(p.Tags))
    for i, t := range p.Tags {
        tags[i] = dto.TagResponse{ID: t.ID, Name: t.Name, Slug: t.Slug}
    }
    return dto.PostResponse{
        ID:          p.ID,
        Title:       p.Title,
        Slug:        p.Slug,
        Content:     p.Content,
        Thumbnail:   p.Thumbnail,
        Status:      string(p.Status),
        Author:      dto.UserResponse{ID: p.Author.ID, Name: p.Author.Name, Email: p.Author.Email},
        Tags:        tags,
        PublishedAt: p.PublishedAt,
        CreatedAt:   p.CreatedAt,
        UpdatedAt:   p.UpdatedAt,
    }
}
