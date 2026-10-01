package config

import (
    "fmt"
    "os"

    "github.com/joho/godotenv"
)

type Config struct {
    DBHost     string
    DBPort     string
    DBUser     string
    DBPassword string
    DBName     string
    AppPort    string
    JWTSecret       string
    JWTExpiredHours string
    CloudinaryCloudName string
    CloudinaryAPIKey    string
    CloudinaryAPISecret string
}

func Load() *Config {
    godotenv.Load()

    return &Config{
        DBHost:     	 os.Getenv("DB_HOST"),
        DBPort:     	 os.Getenv("DB_PORT"),
        DBUser:     	 os.Getenv("DB_USER"),
        DBPassword: 	 os.Getenv("DB_PASSWORD"),
        DBName:     	 os.Getenv("DB_NAME"),
        AppPort:    	 os.Getenv("APP_PORT"),
		JWTSecret:       os.Getenv("JWT_SECRET"),
        JWTExpiredHours: os.Getenv("JWT_EXPIRED_HOURS"),
        CloudinaryCloudName: os.Getenv("CLOUDINARY_CLOUD_NAME"),
        CloudinaryAPIKey:    os.Getenv("CLOUDINARY_API_KEY"),
        CloudinaryAPISecret: string(os.Getenv("CLOUDINARY_API_SECRET")),
    }
}

func (c *Config) DSN() string {
    return fmt.Sprintf(
        "host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
        c.DBHost, c.DBPort, c.DBUser, c.DBPassword, c.DBName,
    )
}