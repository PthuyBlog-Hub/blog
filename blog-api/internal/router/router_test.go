package router

import (
	"testing"

	"github.com/PthuyBlog-Hub/blog-api/internal/config"
	"github.com/gin-gonic/gin"
)

func TestSetupRoutesWithoutPanic(t *testing.T) {
	gin.SetMode(gin.TestMode)

	cfg := &config.Config{
		AllowedOrigins:      "http://localhost:3000,https://*.pages.dev",
		JWTSecret:           "test-secret",
		CloudinaryCloudName: "test-cloud",
		CloudinaryAPIKey:    "test-key",
		CloudinaryAPISecret: "test-secret",
	}

	engine := Setup(cfg)
	if engine == nil {
		t.Fatal("expected non-nil gin engine")
	}

	expected := map[string]bool{
		"GET /api/v1/resume/active":       false,
		"GET /api/v1/resume/active/file":  false,
		"GET /api/v1/resumes":             false,
		"POST /api/v1/resumes":            false,
		"GET /api/v1/resumes/:id/file":     false,
		"PATCH /api/v1/resumes/:id":        false,
		"PATCH /api/v1/resumes/:id/public": false,
		"DELETE /api/v1/resumes/:id":       false,
	}

	for _, r := range engine.Routes() {
		key := r.Method + " " + r.Path
		if _, ok := expected[key]; ok {
			expected[key] = true
		}
	}

	for route, found := range expected {
		if !found {
			t.Errorf("expected route %q to be registered", route)
		}
	}
}
