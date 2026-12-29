package dto

import (
	"time"
	"github.com/PthuyBlog-Hub/blog-api/internal/models"
)

type CreatePostRequest struct {
	Title     string    `json:"title" binding:"required,min=3"`
	Content   string    `json:"content" binding:"required"`
	Thumbnail string    `json:"thumbnail"`
	Status models.PostStatus `json:"status" binding:"required,oneof=draft published"`
	TagIDs  []uint    `json:"tag_ids"`
}

type UpdatePostRequest struct {
	Title     string            `json:"title" binding:"omitempty,min=3"`
	Content   string            `json:"content"`
	Thumbnail *string           `json:"thumbnail"`
	Status    models.PostStatus `json:"status" binding:"omitempty,oneof=draft published"`
	TagIDs    *[]uint           `json:"tag_ids"`
}

type PostResponse struct {
	ID        uint      `json:"id"`
	Title     string    `json:"title"`
	Slug	  string    `json:"slug"`
	Content   string    `json:"content"`
	Thumbnail string    `json:"thumbnail"`
	Status    string `json:"status"`
	Author    UserResponse `json:"author"`
	Tags      []TagResponse  `json:"tags"`
	PublishedAt *time.Time `json:"published_at,omitempty"` 
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type TagResponse struct {
	ID   uint   `json:"id"`
	Name string `json:"name"`
	Slug string `json:"slug"`
}

type PostListResponse struct {
	Data       []PostResponse `json:"posts"`
	Page       int            `json:"page"`
	Limit      int            `json:"limit"`
	Total 	   int64          `json:"total"`
	TotalPages int            `json:"total_pages"`
}