package utils

import (
	"encoding/json"
	"log"
	"net/http"
	"regexp"
	"strings"
)

type ErrorResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message,omitempty"`
	Code    int    `json:"code"`
}

func ValidateInput(username, email, password string) (bool, string) {
	// Username validation: allows only letters, numbers, and periods
	usernameRegex := `^[a-zA-Z0-9.]+$`
	if matched, _ := regexp.MatchString(usernameRegex, username); !matched {
		return false, "Username can only contain letters, numbers, and periods, with no spaces or special characters."
	}

	// Email validation: allows only specific domains
	emailRegex := `^[a-zA-Z0-9]([.]?[a-zA-Z0-9]+)*@(gmail\.com|hotmail\.com|yahoo\.com)$`
	if matched, _ := regexp.MatchString(emailRegex, email); !matched {
		return false, "Email can only contain alphanumerics and ( . ) which can not be placed in the beginning or end of the email and should be from gmail.com, hotmail.com, or yahoo.com."
	}

	// Password validation: at least 8 chars, at least one lower, one upper, one special char, no spaces
	passwordRegex := `^(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9])\S{8,}$`
	if matched, _ := regexp.MatchString(passwordRegex, password); !matched {
		return false, "Password must be at least 8 characters long, contain lower and uppercase letters, at least one special character, and no spaces."
	}

	return true, ""
}

func ParseCategories(raw string) []string {
	valid := map[string]bool{
		"music": true, "art": true, "games": true, "sports": true, "general": true,
	}

	if raw == "" {
		return []string{"general"}
	}

	cats := strings.Split(raw, ",")
	var result []string
	for _, c := range cats {
		c = strings.TrimSpace(c)
		if valid[c] {
			result = append(result, c)
		}
	}

	if len(result) == 0 {
		return []string{"general"}
	}
	return result
}

func WriteJSONError(w http.ResponseWriter, message string, code int) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(code) // Set status code once //for some reason it wont make me use this because else where is setting the header so..

	err := json.NewEncoder(w).Encode(ErrorResponse{
		Success: false,
		Message: message,
		Code:    code,
	})

	if err != nil {
		log.Printf("Failed to write error response: %v", err)
	}
}

func RespondWithJSON(w http.ResponseWriter, statusCode int, payload interface{}) {
	// Marshal first before any header writes
	response, err := json.Marshal(payload)
	if err != nil {
		WriteJSONError(w, "Failed to marshal response", http.StatusInternalServerError)
		return
	}

	// Set headers and write response
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	w.Write(response)
}
