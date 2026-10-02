package database

import (
	"log"

	"github.com/PthuyBlog-Hub/blog-api/internal/config"
	"github.com/PthuyBlog-Hub/blog-api/internal/models"
	"github.com/PthuyBlog-Hub/blog-api/internal/utils"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func Connect(dsn string) {
	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("❌ Không thể kết nối database:", err)
	}
	log.Println("✅ Kết nối database thành công")

	migrate()
}

func migrate() {
	err := DB.AutoMigrate(
		&models.User{},
		&models.Tag{},
		&models.Post{},
	)
	if err != nil {
		log.Fatal("❌ Migration thất bại:", err)
	}
	log.Println("✅ Migration thành công")
}

func SeedAdmin(cfg *config.Config) {
	var count int64
	DB.Model(&models.User{}).Count(&count)
	if count == 0 && cfg.AdminEmail != "" {
		hashed, err := utils.HashPassword(cfg.AdminPassword)
		if err != nil {
			log.Println("❌ Không thể hash mật khẩu admin:", err)
			return
		}
		admin := models.User{
			Name:     cfg.AdminName,
			Email:    cfg.AdminEmail,
			Password: hashed,
		}
		if err := DB.Create(&admin).Error; err != nil {
			log.Println("❌ Không thể tạo tài khoản admin:", err)
			return
		}
		log.Printf("🎉 Đã tự động khởi tạo tài khoản Admin duy nhất: %s (Mật khẩu: %s)\n", cfg.AdminEmail, cfg.AdminPassword)
	}
}
