package models

import "time"

type Tag struct {
    ID        uint   `gorm:"primaryKey;autoIncrement" json:"id"`
    Name      string `gorm:"uniqueIndex;not null" json:"name"`
    Slug      string `gorm:"uniqueIndex;not null" json:"slug"`
    Posts     []Post `gorm:"many2many:post_tags;" json:"posts,omitempty"`
    CreatedAt time.Time `json:"created_at"`
}