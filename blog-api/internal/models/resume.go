package models

import "time"

type Resume struct {
	ID            uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	Title         string    `gorm:"not null" json:"title"`
	FileName      string    `gorm:"not null" json:"file_name"`
	MimeType      string    `gorm:"not null" json:"mime_type"`
	FileSize      int64     `gorm:"not null" json:"file_size"`
	FileData      []byte    `gorm:"type:bytea;not null" json:"-"`
	IsPublic      bool      `gorm:"index;default:false;not null" json:"is_public"`
	DownloadCount int64     `gorm:"default:0;not null" json:"download_count"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}
