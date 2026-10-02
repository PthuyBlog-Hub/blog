package utils

import "testing"

func TestGenerateSlug(t *testing.T) {
	got := GenerateSlug("Hello World Blog")
	expected := "hello-world-blog"
	if got != expected {
		t.Fatalf("expected %q, got %q", expected, got)
	}
}
