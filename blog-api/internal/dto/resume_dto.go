package dto

import "time"

type ToggleResumePublicRequest struct {
	IsPublic *bool `json:"is_public" binding:"required"`
}

type UpdateResumeRequest struct {
	Title    string `json:"title" binding:"required"`
	FileName string `json:"file_name"`
}

type ResumeResponse struct {
	ID            uint      `json:"id"`
	Title         string    `json:"title"`
	FileName      string    `json:"file_name"`
	MimeType      string    `json:"mime_type"`
	FileSize      int64     `json:"file_size"`
	IsPublic      bool      `json:"is_public"`
	DownloadCount int64     `json:"download_count"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}
