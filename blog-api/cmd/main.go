package main

import (
    "log"

    _ "github.com/PthuyBlog-Hub/blog-api/docs"
    "github.com/PthuyBlog-Hub/blog-api/internal/config"
    "github.com/PthuyBlog-Hub/blog-api/internal/database"
    "github.com/PthuyBlog-Hub/blog-api/internal/router"
	"github.com/gin-gonic/gin"
)

// @title           Blog API
// @version         1.0
// @description     Personal Blog API built with Go + Gin
// @host            localhost:8080
// @BasePath        /api/v1
// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization
// @description Type "Bearer" followed by a space and JWT token
func main() {
	gin.SetMode(gin.ReleaseMode)
    cfg := config.Load()

    database.Connect(cfg.DSN())
	
    r := router.Setup(cfg)
	if err := r.SetTrustedProxies(nil); err != nil {
		log.Fatal(err)
	}

    log.Printf("🚀 Server đang chạy tại http://localhost:8080/docs")
    if err := r.Run(":" + cfg.AppPort); err != nil {
		log.Fatal(err)
	}
}