package auth

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/models"
	utils "socialnetwork/internal/utils"
	"strings"
	"time"

	"github.com/gofrs/uuid"
	"golang.org/x/crypto/bcrypt"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req struct {
		UsernameOrEmail string `json:"email"`
		Password        string `json:"password"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	if req.UsernameOrEmail == "" || req.Password == "" {
		utils.WriteJSONError(w, "All fields are required", http.StatusBadRequest)
		return
	}

	log.Println("Login attempt for:", req.UsernameOrEmail)

	// Try to fetch by email or username
	password, userInfo, err := AUTH.GetUserInfo(req.UsernameOrEmail)
	if err != nil {
		utils.WriteJSONError(w, "Invalid Username/Email", http.StatusNotFound)
		return
	}

	if bcrypt.CompareHashAndPassword([]byte(password), []byte(req.Password)) != nil {
		utils.WriteJSONError(w, "Invalid Password", http.StatusNotFound)
		return
	}

	sessionToken, err := uuid.NewV4()
	if err != nil {
		utils.WriteJSONError(w, "Error creating session", http.StatusInternalServerError)
		return
	}

	if err := AUTH.StoreSessionToken(userInfo.Username, sessionToken.String()); err != nil {
		utils.WriteJSONError(w, "Error storing session", http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_token",
		Value:    sessionToken.String(),
		Expires:  time.Now().Add(1 * time.Hour),
		Path:     "/",
		HttpOnly: true,
		Secure:   false, // Set Secure flag for HTTPS
	})

	// Return success response
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]any{"success": true, "message": "Login successful", "user": userInfo})
}

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Header.Get("Content-Type") != "application/json" {
		utils.WriteJSONError(w, "Content-Type must be application/json", http.StatusBadRequest)
		return
	}

	if r.Method != "POST" {
		utils.WriteJSONError(w, "Only POST method is allowed", http.StatusMethodNotAllowed)
		return
	}

	// 2. Request struct
	var req struct {
		Email     string    `json:"email"`
		Password  string    `json:"password"`
		Firstname string    `json:"first_name"`
		Lastname  string    `json:"last_name"`
		Birthdate time.Time `json:"date_of_birth"`
		Username  string    `json:"username"`
		Nickname  string    `json:"nickname"`
		Aboutme   string    `json:"about_me"`
		Avatar    string    `json:"avatar"`
		Gender    string    `json:"gender"`
		Type      string    `json:"type"`
		CreatedAt time.Time `json:"created_at"`
	}

	log.Println("Received registration request")

	// 3. JSON decoding
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	r.ParseMultipartForm(10 << 20) // 10MB limit

	file, handler, err := r.FormFile("avatar")
	if err != nil {
		fmt.Println("Error getting file:", err)
		return
	}
	defer file.Close()

	fmt.Printf("Uploaded File: %+v\n", handler.Filename)
	fmt.Printf("File Size: %+v\n", handler.Size)
	fmt.Printf("MIME Header: %+v\n", handler.Header)

	// Read other form data
	username := r.FormValue("username")
	fmt.Println("Username:", username)

	log.Println("Registration attempt for:", req.Username)

	req.Gender = strings.ToLower(strings.TrimSpace(req.Gender))
	if req.Gender == "male" {
		req.Gender = "MALE"
	} else if req.Gender == "female" {
		req.Gender = "FEMALE"
	} else {
		utils.WriteJSONError(w, "Gender must be 'male' or 'female'", http.StatusBadRequest)
		return
	}
	// 5. Validation
	if req.Username == "" || req.Password == "" || req.Firstname == "" ||
		req.Lastname == "" || req.Email == "" || req.Gender == "" {
		utils.WriteJSONError(w, "All fields are required", http.StatusBadRequest)
		return
	}

	if len(req.Password) < 8 {
		utils.WriteJSONError(w, "Password must be at least 8 characters", http.StatusBadRequest)
		return
	} else if strings.Contains(req.Password, " ") {
		utils.WriteJSONError(w, "Password Cannot Contain Spaces", http.StatusBadRequest)
		return
	}

	// 6. Email validation
	if !strings.Contains(req.Email, "@") || !strings.Contains(req.Email, ".") {
		utils.WriteJSONError(w, "Please provide a valid email", http.StatusBadRequest)
		return
	}

	// 7. Password hashing
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		utils.WriteJSONError(w, "Failed to secure password", http.StatusInternalServerError)
		return
	}

	var mediaPath string

	// file, handler, err := r.FormFile("avatar")
	if err == nil {
		defer file.Close()
		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/avatarMedia/%s", fileName)
		dst, err := os.Create(savePath)
		if err != nil {
			utils.WriteJSONError(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		defer dst.Close()
		_, err = io.Copy(dst, file)
		if err != nil {
			utils.WriteJSONError(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		mediaPath = fmt.Sprintf("/uploads/avatarMedia/%s", fileName)

		// mediaPath = fmt.Sprintf("./internal/database/uploads/commentsMedia/%s", fileName)

		fileExtension := filepath.Ext(handler.Filename)
		fmt.Println(fileExtension)
		// Check file extension
		validExtensions := map[string]string{
			".jpg":  "IMAGE",
			".jpeg": "IMAGE",
			".png":  "IMAGE",
			".svg":  "IMAGE",
			".gif":  "IMAGE",
		}

		_, valid := validExtensions[fileExtension]
		if !valid {
			utils.WriteJSONError(w, "Invalid File Type", http.StatusSeeOther)
			return
		}

		if err != nil {
			utils.WriteJSONError(w, "Error inserting media into database", http.StatusInternalServerError)
			return
		}

		req.Avatar = mediaPath
	}

	user := models.User{
		Email:       req.Email,
		Password:    string(hashedPassword),
		FirstName:   req.Firstname,
		LastName:    req.Lastname,
		DateOfBirth: req.Birthdate,
		Avatar:      req.Avatar,
		Gender:      req.Gender,
		Username:    req.Username,
		Nickname:    req.Nickname,
		AboutMe:     req.Aboutme,
		Type:        req.Type,
		CreatedAt:   req.CreatedAt,
	}

	if err := AUTH.SaveUserInRegister(user); err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	// 13. Success response
	utils.RespondWithJSON(w, http.StatusCreated, map[string]any{
		"success": true,
		"message": "Registration successful",
	})

}

func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	_, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if err = AUTH.DeleteSessionToken(username); err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_token",
		Value:    "",
		Expires:  time.Now().Add(-1 * time.Hour),
		Path:     "/",
		HttpOnly: true,
		Secure:   true,
	})

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Logout Successful!",
	})
}

func ValidateSessionHandler(w http.ResponseWriter, r *http.Request) { // for now this should be good we can check it later togather
	_, _, err := AUTH.GetUserFromSession(r)

	if err != nil {
		log.Println("Session validation failed:", err)
		utils.RespondWithJSON(w, http.StatusUnauthorized, map[string]any{
			"valid": false,
		})
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"valid": true,
	})
}

func GetUserInfoHandler(w http.ResponseWriter, r *http.Request) {
	_, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "User cannot be found from session", http.StatusNotFound)
		return
	}

	_, userInfo, err := AUTH.GetUserInfo(username)
	if err != nil {
		utils.WriteJSONError(w, "Invalid Username/Email", http.StatusUnauthorized)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"user":    userInfo,
	})
}

// GetUser retrieves the username and hashed password for a given email.
