package utils

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"socialnetwork/internal/models"
	"strings"
	"time"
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

func HandleMedia(r *http.Request, uploadDir, mediaType string) (models.Media, error) {
	var media models.Media

	file, handler, err := r.FormFile(mediaType)
	if err != nil {
		// No file provided is not necessarily an error — return empty media
		return media, nil
	}
	defer file.Close()

	ext := strings.ToLower(filepath.Ext(handler.Filename))
	var allowedTypes map[string]string

	switch mediaType {
	case "media":
		allowedTypes = map[string]string{
			".jpg": "IMAGE", ".jpeg": "IMAGE", ".png": "IMAGE", ".svg": "IMAGE", ".gif": "IMAGE", ".webp": "IMAGE",
			".mp4": "VIDEO", ".mov": "VIDEO", ".avi": "VIDEO",
		}
	case "avatar":
		allowedTypes = map[string]string{
			".jpg": "IMAGE", ".jpeg": "IMAGE", ".png": "IMAGE", ".svg": "IMAGE", ".gif": "IMAGE", ".webp": "IMAGE",
		}
	default:
		return media, fmt.Errorf("Unknown media type: %s", mediaType)
	}

	fileType, ok := allowedTypes[ext]
	if !ok {
		return media, fmt.Errorf("Invalid file type")
	}
	media.FileType = fileType

	timestamp := time.Now().UnixNano()
	fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
	media.MediaPath = "/uploads/" + uploadDir + "/" + fileName
	media.SavePath = filepath.Join("./internal/database/uploads/" + uploadDir, fileName)

	tempFile, err := os.CreateTemp("", "upload-*"+ext)
	if err != nil {
		return media, fmt.Errorf("Failed to create temp file")
	}
	media.TempFile = tempFile

	if _, err := io.Copy(tempFile, file); err != nil {
		tempFile.Close()
		os.Remove(tempFile.Name()) // manual cleanup if copy fails
		return media, fmt.Errorf("Failed to write to temp file")
	}

	// Do not close or remove the temp file here – let the caller decide
	return media, nil
}

func GetCategories(r *http.Request) []string {
	categories := r.Form["categories"]
	if len(categories) == 0 || (len(categories) == 1 && strings.TrimSpace(categories[0]) == "") {
		categories = []string{"general"}
	} else {
		valid := map[string]bool{
			"music": true, "art": true, "games": true, "sports": true, "general": true,
		}
		filtered := []string{}
		for _, cat := range categories {
			cat = strings.TrimSpace(cat)
			if valid[cat] {
				filtered = append(filtered, cat)
			}
		}
		if len(filtered) == 0 {
			categories = []string{"general"}
		} else {
			categories = filtered
		}
	}

	return categories
}