package config

import (
	"fmt"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	DatabaseURL         string
	DBHost              string
	DBPort              string
	DBUser              string
	DBPassword          string
	DBName              string
	DBSSLMode           string
	AppPort             string
	AllowedOrigins      string
	JWTSecret           string
	JWTExpiredHours     string
	CloudinaryCloudName string
	CloudinaryAPIKey    string
	CloudinaryAPISecret string
	AdminName           string
	AdminEmail          string
	AdminPassword       string
}

func Load() *Config {
	godotenv.Load()

	port := os.Getenv("PORT")
	if port == "" {
		port = getEnvOrDefault("APP_PORT", "8080")
	}

	return &Config{
		DatabaseURL:         os.Getenv("DATABASE_URL"),
		DBHost:              getEnvOrDefault("DB_HOST", "localhost"),
		DBPort:              getEnvOrDefault("DB_PORT", "5432"),
		DBUser:              getEnvOrDefault("DB_USER", "postgres"),
		DBPassword:          os.Getenv("DB_PASSWORD"),
		DBName:              getEnvOrDefault("DB_NAME", "blog_db"),
		DBSSLMode:           getEnvOrDefault("DB_SSLMODE", "disable"),
		AppPort:             port,
		AllowedOrigins:      os.Getenv("ALLOWED_ORIGINS"),
		JWTSecret:           os.Getenv("JWT_SECRET"),
		JWTExpiredHours:     getEnvOrDefault("JWT_EXPIRED_HOURS", "24"),
		CloudinaryCloudName: os.Getenv("CLOUDINARY_CLOUD_NAME"),
		CloudinaryAPIKey:    os.Getenv("CLOUDINARY_API_KEY"),
		CloudinaryAPISecret: string(os.Getenv("CLOUDINARY_API_SECRET")),
		AdminName:           getEnvOrDefault("ADMIN_NAME", "Phan Trọng Huy"),
		AdminEmail:          getEnvOrDefault("ADMIN_EMAIL", "pthuy200307@gmail.com"),
		AdminPassword:       getEnvOrDefault("ADMIN_PASSWORD", "admin123456"),
	}
}

func (c *Config) DSN() string {
	if c.DatabaseURL != "" {
		return c.DatabaseURL
	}
	sslMode := c.DBSSLMode
	if sslMode == "" {
		sslMode = "disable"
	}
	return fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		c.DBHost, c.DBPort, c.DBUser, c.DBPassword, c.DBName, sslMode,
	)
}

func getEnvOrDefault(key, fallback string) string {
	val := os.Getenv(key)
	if val == "" {
		return fallback
	}
	return val
}
