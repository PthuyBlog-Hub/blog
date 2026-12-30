package router

import (
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/PthuyBlog-Hub/blog-api/internal/config"
	"github.com/PthuyBlog-Hub/blog-api/internal/handlers"
	"github.com/PthuyBlog-Hub/blog-api/internal/middleware"
	"github.com/PthuyBlog-Hub/blog-api/internal/services"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"
)

func Setup(cfg *config.Config) *gin.Engine {
	r := gin.Default()

	origins := []string{"http://localhost:3000", "http://127.0.0.1:3000"}
	if cfg.AllowedOrigins != "" {
		for _, origin := range strings.Split(cfg.AllowedOrigins, ",") {
			if trimmed := strings.TrimRight(strings.TrimSpace(origin), "/"); trimmed != "" {
				origins = append(origins, trimmed)
			}
		}
	}

	r.Use(cors.New(cors.Config{
		AllowOriginFunc: func(origin string) bool {
			for _, allowed := range origins {
				if allowed == "*" || allowed == origin {
					return true
				}
				if strings.Contains(allowed, "*") {
					parts := strings.Split(allowed, "*")
					if len(parts) == 2 && strings.HasPrefix(origin, parts[0]) && strings.HasSuffix(origin, parts[1]) {
						return true
					}
				}
			}
			return false
		},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"message": "Blog API is running 🚀",
		})
	})

	// Swagger UI (fallback)
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	// Scalar UI (đẹp hơn) — serve HTML inline
	r.GET("/docs", func(c *gin.Context) {
		c.Data(http.StatusOK, "text/html; charset=utf-8", []byte(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Blog API Docs</title>
            <meta charset="utf-8"/>
            <meta name="viewport" content="width=device-width, initial-scale=1"/>
        </head>
        <body>
            <script id="api-reference" data-url="/swagger/doc.json"></script>
            <script>
                document.getElementById('api-reference').dataset.configuration = JSON.stringify({
                    authentication: {
                        preferredSecurityScheme: 'BearerAuth',
                        apiKey: {
                            token: 'Bearer '
                        }
                    }
                })
            </script>
            <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
        </body>
        </html>`))
	})

	cloudinaryService, err := services.NewCloudinaryService(cfg)
	if err != nil {
		log.Fatal("❌ Không thể khởi tạo Cloudinary:", err)
	}

	// API v1
	v1 := r.Group("/api/v1")
	{
		authHandler := handlers.NewAuthHandler(cfg)
		auth := v1.Group("/auth")
		{
			auth.POST("/login", authHandler.Login)
		}

		postHandler := handlers.NewPostHandler()
		posts := v1.Group("/posts")
		{
			posts.GET("", middleware.OptionalAuth(cfg.JWTSecret), postHandler.GetPosts)
			posts.GET("/", middleware.OptionalAuth(cfg.JWTSecret), postHandler.GetPosts)
			posts.GET("/:slug", middleware.OptionalAuth(cfg.JWTSecret), postHandler.GetPostbySlug)
			protected := posts.Group("")
			protected.Use(middleware.AuthRequired(cfg.JWTSecret))
			{
				protected.POST("", postHandler.CreatePost)
				protected.POST("/", postHandler.CreatePost)
				protected.PUT("/:id", postHandler.UpdatePost)
				protected.DELETE("/:id", postHandler.DeletePost)
			}
		}

		tagHandler := handlers.NewTagHandler()
		tags := v1.Group("/tags")
		{
			tags.GET("", tagHandler.GetTags)
			tags.GET("/", tagHandler.GetTags)
			protected := tags.Group("")
			protected.Use(middleware.AuthRequired(cfg.JWTSecret))
			{
				protected.POST("", tagHandler.CreateTag)
				protected.POST("/", tagHandler.CreateTag)
				protected.DELETE("/:id", tagHandler.DeleteTag)
			}
		}

		uploadHandler := handlers.NewUploadHandler(cloudinaryService)
		upload := v1.Group("/upload")
		upload.Use(middleware.AuthRequired(cfg.JWTSecret))
		{
			upload.POST("", uploadHandler.UploadImage)
			upload.POST("/", uploadHandler.UploadImage)
			upload.DELETE("", uploadHandler.DeleteImage)
			upload.DELETE("/", uploadHandler.DeleteImage)
		}

		resumeHandler := handlers.NewResumeHandler()
		// Public singleton endpoints (separate prefix from /resumes/:id to avoid Gin radix conflict)
		resumePublic := v1.Group("/resume")
		{
			resumePublic.GET("/active", resumeHandler.GetActiveResume)
			resumePublic.GET("/active/file", resumeHandler.DownloadActiveResume)
		}

		// Admin resume management endpoints
		resumes := v1.Group("/resumes")
		resumes.Use(middleware.AuthRequired(cfg.JWTSecret))
		{
			resumes.GET("", resumeHandler.GetResumes)
			resumes.GET("/", resumeHandler.GetResumes)
			resumes.POST("", resumeHandler.UploadResume)
			resumes.POST("/", resumeHandler.UploadResume)
			resumes.GET("/:id/file", resumeHandler.DownloadResumeByID)
			resumes.PATCH("/:id", resumeHandler.UpdateResume)
			resumes.PATCH("/:id/public", resumeHandler.ToggleResumePublic)
			resumes.DELETE("/:id", resumeHandler.DeleteResume)
		}
	}

	return r
}
