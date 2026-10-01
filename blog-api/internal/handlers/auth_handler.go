package handlers

import (
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/PthuyBlog-Hub/blog-api/internal/config"
    "github.com/PthuyBlog-Hub/blog-api/internal/database"
    "github.com/PthuyBlog-Hub/blog-api/internal/dto"
    "github.com/PthuyBlog-Hub/blog-api/internal/models"
    "github.com/PthuyBlog-Hub/blog-api/internal/utils"
)

type AuthHandler struct {
    cfg *config.Config
}

func NewAuthHandler(cfg *config.Config) *AuthHandler {
    return &AuthHandler{cfg: cfg}
}

// Register godoc
// @Summary      Register
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        body body dto.RegisterRequest true "Register information"
// @Success      201 {object} dto.AuthResponse
// @Failure      400 {object} map[string]string
// @Failure      409 {object} map[string]string
// @Router       /auth/register [post]
func (h *AuthHandler) Register(c *gin.Context) {
    var req dto.RegisterRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    var existing models.User
    if err := database.DB.Where("email = ?", req.Email).First(&existing).Error; err == nil {
        c.JSON(http.StatusConflict, gin.H{"error": "Email already in use"})
        return
    }

    hashed, err := utils.HashPassword(req.Password)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Error processing password"})
        return
    }

    user := models.User{
        Name:     req.Name,
        Email:    req.Email,
        Password: hashed,
    }

    if err := database.DB.Create(&user).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot create account"})
        return
    }

    token, err := utils.GenerateToken(user.ID, user.Email, h.cfg.JWTSecret, h.cfg.JWTExpiredHours)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot generate token"})
        return
    }

    c.JSON(http.StatusCreated, dto.AuthResponse{
        Token: token,
        User:  dto.UserResponse{ID: user.ID, Name: user.Name, Email: user.Email},
    })
}

// Login godoc
// @Summary      Login
// @Tags         auth
// @Accept       json
// @Produce      json
// @Param        body body dto.LoginRequest true "Login information"
// @Success      200 {object} dto.AuthResponse
// @Failure      400 {object} map[string]string
// @Failure      401 {object} map[string]string
// @Router       /auth/login [post]
func (h *AuthHandler) Login(c *gin.Context) {
    var req dto.LoginRequest
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    var user models.User
    if err := database.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Email or password is incorrect"})
        return
    }

    if !utils.CheckPassword(req.Password, user.Password) {
        c.JSON(http.StatusUnauthorized, gin.H{"error": "Email or password is incorrect"})
        return
    }

    token, err := utils.GenerateToken(user.ID, user.Email, h.cfg.JWTSecret, h.cfg.JWTExpiredHours)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Cannot generate token"})
        return
    }

    c.JSON(http.StatusOK, dto.AuthResponse{
        Token: token,
        User:  dto.UserResponse{ID: user.ID, Name: user.Name, Email: user.Email},
    })
}