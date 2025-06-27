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
		Secure:   false,
	})

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]any{"success": true, "message": "Login successful", "user": userInfo})
}

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Only POST method is allowed", http.StatusMethodNotAllowed)
		return
	}

	log.Println("Received registration request")

	err := r.ParseMultipartForm(10 << 20)
	if err != nil {
		utils.WriteJSONError(w, "Error parsing form data", http.StatusBadRequest)
		return
	}

	email := r.FormValue("email")
	password := r.FormValue("password")
	firstname := r.FormValue("first_name")
	lastname := r.FormValue("last_name")
	birthdateStr := r.FormValue("date_of_birth")
	username := r.FormValue("username")
	nickname := r.FormValue("nickname")
	aboutme := r.FormValue("about_me")
	gender := r.FormValue("gender")
	userType := r.FormValue("type")

	log.Println("Registration attempt for:", username)

	var birthdate time.Time
	if birthdateStr != "" {
		birthdate, err = time.Parse("2006-01-02", birthdateStr)
		if err != nil {
			utils.WriteJSONError(w, "Invalid date format. Use YYYY-MM-DD", http.StatusBadRequest)
			return
		}
	}

	gender = strings.ToLower(strings.TrimSpace(gender))
	switch gender {
	case "male":
		gender = "MALE"
	case "female":
		gender = "FEMALE"
	default:
		utils.WriteJSONError(w, "Gender must be 'male' or 'female'", http.StatusBadRequest)
		return
	}

	if username == "" || password == "" || firstname == "" ||
		lastname == "" || email == "" || gender == "" {
		utils.WriteJSONError(w, "All fields are required", http.StatusBadRequest)
		return
	}

	if len(password) < 8 {
		utils.WriteJSONError(w, "Password must be at least 8 characters", http.StatusBadRequest)
		return
	} else if strings.Contains(password, " ") {
		utils.WriteJSONError(w, "Password Cannot Contain Spaces", http.StatusBadRequest)
		return
	}

	if !strings.Contains(email, "@") || !strings.Contains(email, ".") {
		utils.WriteJSONError(w, "Please provide a valid email", http.StatusBadRequest)
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		utils.WriteJSONError(w, "Failed to secure password", http.StatusInternalServerError)
		return
	}

	var avatarPath string

	file, handler, err := r.FormFile("avatar")
	if err == nil {
		defer file.Close()

		fmt.Printf("Uploaded File: %+v\n", handler.Filename)
		fmt.Printf("File Size: %+v\n", handler.Size)
		fmt.Printf("MIME Header: %+v\n", handler.Header)

		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/avatarMedia/%s", fileName)

		dst, err := os.Create(savePath)
		if err != nil {
			utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
			return
		}
		defer dst.Close()

		_, err = io.Copy(dst, file)
		if err != nil {
			utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
			return
		}

		avatarPath = fmt.Sprintf("/uploads/avatarMedia/%s", fileName)

		fileExtension := filepath.Ext(handler.Filename)
		validExtensions := map[string]bool{
			".jpg":  true,
			".jpeg": true,
			".png":  true,
			".svg":  true,
			".gif":  true,
		}

		if !validExtensions[strings.ToLower(fileExtension)] {

			os.Remove(savePath)
			utils.WriteJSONError(w, "Invalid file type. Only jpg, jpeg, png, svg, gif are allowed", http.StatusBadRequest)
			return
		}
	} else if err != http.ErrMissingFile {

		utils.WriteJSONError(w, "Error processing avatar file", http.StatusBadRequest)
		return
	}

	user := models.User{
		Email:       email,
		Password:    string(hashedPassword),
		FirstName:   firstname,
		LastName:    lastname,
		DateOfBirth: birthdate,
		Avatar:      avatarPath,
		Gender:      gender,
		Username:    username,
		Nickname:    nickname,
		AboutMe:     aboutme,
		Type:        userType,
		CreatedAt:   time.Now(),
	}

	if err := AUTH.SaveUserInRegister(user); err != nil {

		if avatarPath != "" {
			os.Remove(fmt.Sprintf("./internal/database%s", avatarPath))
		}
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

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

func ValidateSessionHandler(w http.ResponseWriter, r *http.Request) {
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
