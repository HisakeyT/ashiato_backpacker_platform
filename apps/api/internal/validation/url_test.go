package validation

import "testing"

func TestIsHTTPURLAcceptsAbsoluteURLs(t *testing.T) {
	tests := []struct {
		name  string
		value string
	}{
		{name: "https", value: "https://example.com/maps?q=Kyoto#place"},
		{name: "http", value: "http://example.com/map"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if !IsHTTPURL(tt.value) {
				t.Fatalf("IsHTTPURL(%q) = false", tt.value)
			}
		})
	}
}

func TestIsHTTPURLRejectsInvalidURLs(t *testing.T) {
	tests := []struct {
		name  string
		value string
	}{
		{name: "empty", value: ""},
		{name: "relative", value: "/maps"},
		{name: "missing scheme", value: "//example.com/maps"},
		{name: "missing host", value: "https:///maps"},
		{name: "javascript", value: "javascript:alert(1)"},
		{name: "ftp", value: "ftp://example.com/maps"},
		{name: "credentials", value: "https://user:pass@example.com/maps"},
		{name: "malformed escape", value: "https://example.com/%zz"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if IsHTTPURL(tt.value) {
				t.Fatalf("IsHTTPURL(%q) = true", tt.value)
			}
		})
	}
}
