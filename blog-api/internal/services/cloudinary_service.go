package services

import (
    "context"
    "fmt"
    "mime/multipart"

    "github.com/cloudinary/cloudinary-go/v2"
    "github.com/cloudinary/cloudinary-go/v2/api/uploader"
    "github.com/PthuyBlog-Hub/blog-api/internal/config"
)

type CloudinaryService struct {
    client *cloudinary.Cloudinary
}

func NewCloudinaryService(cfg *config.Config) (*CloudinaryService, error) {
    client, err := cloudinary.NewFromParams(
        cfg.CloudinaryCloudName,
        cfg.CloudinaryAPIKey,
        cfg.CloudinaryAPISecret,
    )
    if err != nil {
        return nil, fmt.Errorf("không thể khởi tạo Cloudinary: %w", err)
    }
    return &CloudinaryService{client: client}, nil
}

func (s *CloudinaryService) UploadImage(file multipart.File, folder string) (string, string, error) {
    ctx := context.Background()

    result, err := s.client.Upload.Upload(ctx, file, uploader.UploadParams{
        Folder:         "blog/" + folder,
        Transformation: "f_auto,q_auto", 
    })
    if err != nil {
        return "", "", fmt.Errorf("upload thất bại: %w", err)
    }

    return result.SecureURL, result.PublicID, nil
}

func (s *CloudinaryService) DeleteImage(publicID string) error {
    ctx := context.Background()

    _, err := s.client.Upload.Destroy(ctx, uploader.DestroyParams{
        PublicID: publicID,
    })
    return err
}