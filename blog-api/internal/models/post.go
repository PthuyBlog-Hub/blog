package models

import (
    "time"

    "gorm.io/gorm"
)

type PostStatus string

const (
    StatusDraft     PostStatus = "draft"
    StatusPublished PostStatus = "published"
)

type Post struct {
    ID          uint           `gorm:"primaryKey;autoIncrement" json:"id"`
    Title       string         `gorm:"not null" json:"title"`
    Slug        string         `gorm:"uniqueIndex;not null" json:"slug"`
    Content     string         `gorm:"type:text" json:"content"`
    Thumbnail   string         `json:"thumbnail"`
    Status      PostStatus     `gorm:"default:draft" json:"status"`
    AuthorID    uint           `gorm:"not null" json:"author_id"`
    Author      User           `gorm:"foreignKey:AuthorID" json:"author,omitempty"`
    Tags        []Tag          `gorm:"many2many:post_tags;" json:"tags,omitempty"`
    PublishedAt *time.Time     `json:"published_at"`
    CreatedAt   time.Time      `json:"created_at"`
    UpdatedAt   time.Time      `json:"updated_at"`
    DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}