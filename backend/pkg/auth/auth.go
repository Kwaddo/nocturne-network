package auth

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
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
		SameSite: http.SameSiteStrictMode,
		HttpOnly: true,
		Secure:   true,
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

	if err := r.ParseMultipartForm(10 << 20); err != nil {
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

	if len(firstname) > 32 {
		utils.WriteJSONError(w, "First name must be 32 characters or less", http.StatusBadRequest)
		return
	}
	if len(lastname) > 32 {
		utils.WriteJSONError(w, "Last name must be 32 characters or less", http.StatusBadRequest)
		return
	}
	if len(username) < 2 || len(username) > 20 {
		utils.WriteJSONError(w, "Username must be between 2 and 20 characters", http.StatusBadRequest)
		return
	}
	if len(nickname) > 0 && (len(nickname) < 2 || len(nickname) > 20) {
		utils.WriteJSONError(w, "Nickname must be between 2 and 20 characters", http.StatusBadRequest)
		return
	}
	if len(aboutme) > 0 && len(aboutme) > 500 {
		utils.WriteJSONError(w, "About me must be 500 characters or less", http.StatusBadRequest)
		return
	}

	var birthdate time.Time
	var err error
	if birthdateStr != "" {
		birthdate, err = time.Parse("2006-01-02", birthdateStr)
		if err != nil {
			utils.WriteJSONError(w, "Invalid date format. Use YYYY-MM-DD", http.StatusBadRequest)
			return
		}
		if birthdate.After(time.Now()) {
			utils.WriteJSONError(w, "Birthdate cannot be in the future", http.StatusBadRequest)
			return
		}
		today := time.Now()
		age := today.Year() - birthdate.Year()
		if today.Month() < birthdate.Month() || (today.Month() == birthdate.Month() && today.Day() < birthdate.Day()) {
			age--
		}
		if age < 13 {
			utils.WriteJSONError(w, "You must be at least 13 years old to register", http.StatusBadRequest)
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

	if strings.TrimSpace(username) == "" ||
		strings.TrimSpace(password) == "" ||
		strings.TrimSpace(firstname) == "" ||
		strings.TrimSpace(lastname) == "" ||
		strings.TrimSpace(email) == "" ||
		strings.TrimSpace(gender) == "" {
		utils.WriteJSONError(w, "All fields are required", http.StatusBadRequest)
		return
	}

	if len(password) < 8 {
		utils.WriteJSONError(w, "Password must be at least 8 characters", http.StatusBadRequest)
		return
	} else if strings.Contains(password, " ") {
		utils.WriteJSONError(w, "Password cannot contain spaces", http.StatusBadRequest)
		return
	} else if len(password) > 64 {
		utils.WriteJSONError(w, "Password must be less than 64 characters", http.StatusBadRequest)
		return
	}

	if email != "" && !utils.IsValidEmail(email) {
		utils.WriteJSONError(w, "Please provide a valid email", http.StatusBadRequest)
		return
	}

	if !utils.IsAlphaOnly(firstname) || !utils.IsAlphaOnly(lastname) {
		utils.WriteJSONError(w, "First name and last name must contain only letters, no spaces or numbers", http.StatusBadRequest)
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		utils.WriteJSONError(w, "Failed to secure password", http.StatusInternalServerError)
		return
	}

	media, err := utils.HandleMedia(r, "avatarMedia", "avatar")
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	defer func() {
		if media.TempFile != nil {
			media.TempFile.Close()
			os.Remove(media.TempFile.Name())
		}
	}()

	var avatarPath string
	if media.TempFile != nil {
		media.TempFile.Close()
		if err := utils.SafeMove(media.TempFile.Name(), media.SavePath); err != nil {
			log.Println("Failed to save avatar:", err)
			utils.WriteJSONError(w, "Failed to save avatar", http.StatusInternalServerError)
			return
		}
		avatarPath = media.MediaPath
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
			_ = os.Remove("." + avatarPath) // Clean up saved file if DB save fails
		}

		utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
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
		Secure:   false,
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
		http.SetCookie(w, &http.Cookie{
			Name:     "session_token",
			Value:    "",
			Expires:  time.Now().Add(-1 * time.Hour),
			Path:     "/",
			HttpOnly: true,
			Secure:   false,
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
