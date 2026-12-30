package handlers

import (
	"bytes"
	"testing"
)

func TestValidatePDFFile(t *testing.T) {
	validPDF := []byte("%PDF-1.7\n1 0 obj\n<<>>\nendobj\n")

	if err := validatePDFFile("Phan-Trong-Huy-CV.pdf", validPDF); err != nil {
		t.Fatalf("expected valid PDF to pass, got error: %v", err)
	}

	if err := validatePDFFile("resume.PDF", validPDF); err != nil {
		t.Fatalf("expected uppercase .PDF extension to pass, got error: %v", err)
	}

	if err := validatePDFFile("resume.txt", validPDF); err == nil {
		t.Fatalf("expected non-.pdf extension to fail")
	}

	if err := validatePDFFile("fake.pdf", []byte("not a real pdf")); err == nil {
		t.Fatalf("expected invalid PDF magic bytes to fail")
	}

	if err := validatePDFFile("empty.pdf", nil); err == nil {
		t.Fatalf("expected empty file to fail")
	}

	oversized := append([]byte("%PDF-1.7\n"), bytes.Repeat([]byte("a"), int(MaxResumeFileSize))...)
	if err := validatePDFFile("huge.pdf", oversized); err == nil {
		t.Fatalf("expected oversized PDF (>5MB) to fail")
	}
}

func TestSanitizePDFFileName(t *testing.T) {
	tests := []struct {
		input string
		want  string
	}{
		{"Phan-Trong-Huy-CV.pdf", "Phan-Trong-Huy-CV.pdf"},
		{`../../evil"name;.pdf`, "evilname.pdf"},
		{"   ", "resume.pdf"},
		{"my-cv", "my-cv.pdf"},
	}

	for _, tc := range tests {
		got := sanitizePDFFileName(tc.input)
		if got != tc.want {
			t.Errorf("sanitizePDFFileName(%q) = %q, want %q", tc.input, got, tc.want)
		}
	}
}
