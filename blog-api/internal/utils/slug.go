package utils

import (
	"regexp"
	"strings"

	"golang.org/x/text/unicode/norm"
	"golang.org/x/text/transform"
)

func GenerateSlug(title string) string {
	t := transform.Chain(norm.NFD, transform.RemoveFunc(func(r rune ) bool{
		return !('a' <= r && r <= 'z') && !('0' <= r && r <= '9') && 
		!('A' <= r && r <= 'Z') && r != ' '
	}), norm.NFC)
	
	slug, _, _ := transform.String(t, title)
	slug = strings.ToLower(slug)
	slug = regexp.MustCompile(`\s+`).ReplaceAllString(slug, "-")
	slug = regexp.MustCompile(`[^a-z0-9]+`).ReplaceAllString(slug, "-")
	return slug
}