package middleware

import (
    "net/http"
    "strings"

    "github.com/gin-gonic/gin"
    "github.com/PthuyBlog-Hub/blog-api/internal/utils"
    "log"
)

func AuthRequired(secret string) gin.HandlerFunc {
    return func(c *gin.Context) {
        authHeader := c.GetHeader("Authorization")
        log.Println("Authorization Header:", authHeader)
        if authHeader == "" {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Thiếu token xác thực"})
            return
        }

        tokenStr := authHeader
        if strings.HasPrefix(authHeader, "Bearer ") {
            tokenStr = strings.TrimPrefix(authHeader, "Bearer ")
        }
        claims, err := utils.ValidateToken(tokenStr, secret)
        if err != nil {
            c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Token không hợp lệ hoặc đã hết hạn"})
            return
        }

        c.Set("userID", claims.UserID)
        c.Set("email", claims.Email)
        c.Next()
    }
}

func OptionalAuth(secret string) gin.HandlerFunc {
    return func(c *gin.Context) {
        authHeader := c.GetHeader("Authorization")
        if authHeader != "" {
            tokenStr := authHeader
            if strings.HasPrefix(authHeader, "Bearer ") {
                tokenStr = strings.TrimPrefix(authHeader, "Bearer ")
            }
            claims, err := utils.ValidateToken(tokenStr, secret)
            if err == nil {
                c.Set("userID", claims.UserID)
                c.Set("email", claims.Email)
            }
        }
        c.Next()
    }
}