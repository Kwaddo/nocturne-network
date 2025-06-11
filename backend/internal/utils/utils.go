package utils

import (
	"encoding/json"
	"net/http"
	"regexp"
)

type ErrorResponse struct {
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

func WriteJSONError(w http.ResponseWriter, message string, code int) {
	// Create response without writing headers
	errResponse := ErrorResponse{
		Message: message,
		Code:    code,
	}

	// Marshal first
	response, err := json.Marshal(errResponse)
	if err != nil {
		// Fallback to simple error if marshaling fails
		w.Header().Set("Content-Type", "text/plain")
		w.WriteHeader(http.StatusInternalServerError)
		w.Write([]byte("Internal server error"))
		return
	}

	// Set headers and write
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	w.Write(response)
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
