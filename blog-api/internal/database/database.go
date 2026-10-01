package database

import (
    "log"

	"github.com/PthuyBlog-Hub/blog-api/internal/models"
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