package auth

import (
	"encoding/json"
	"fmt"
	"net/http"
	dbFuncs "socialnetwork/internal/database/db_funcs"
	"socialnetwork/internal/models"
	utils "socialnetwork/internal/utils"
	"strings"
	"time"

	"github.com/gofrs/uuid"
	"golang.org/x/crypto/bcrypt"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == "POST" {
		if err := r.ParseForm(); err != nil {
			utils.WriteJSONError(w, "Invalid form data", http.StatusBadRequest)
			return
		}

		loginInput, password := r.FormValue("username"), r.FormValue("password")
		if len(loginInput) > 50 || len(password) > 50 || len(loginInput) < 3 || len(password) < 8 {
			utils.WriteJSONError(w, "Username/email must be between 3-50 characters and password between 8-50 characters", http.StatusBadRequest)
			return
		}
		if loginInput == "" || password == "" {
			utils.WriteJSONError(w, "All fields are required", http.StatusBadRequest)
			return
		}

		var username, storedHashedPassword string
		var err error

		// Try to fetch by email or username
		username, storedHashedPassword, err = dbFuncs.GetUserForLogin(loginInput)
		if err != nil {
			utils.WriteJSONError(w, "Invalid Credentials", http.StatusUnauthorized)
			return
		}
		if err != nil || bcrypt.CompareHashAndPassword([]byte(storedHashedPassword), []byte(password)) != nil {
			utils.WriteJSONError(w, "Invalid username/email or password", http.StatusUnauthorized)
			return
		}

		sessionToken, err := uuid.NewV4()
		if err != nil {
			utils.WriteJSONError(w, "Error creating session", http.StatusInternalServerError)
			return
		}
		err = dbFuncs.StoreSessionToken(username, sessionToken.String())
		if err != nil {
			utils.WriteJSONError(w, "Error storing session", http.StatusInternalServerError)
			return
		}

		http.SetCookie(w, &http.Cookie{
			Name:     "session_token",
			Value:    sessionToken.String(),
			Expires:  time.Now().Add(1 * time.Hour),
			Path:     "/",
			HttpOnly: true,
			Secure:   true, // Set Secure flag for HTTPS
		})

		// Return success response
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"message": "Login successful"})
	} else {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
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

	// 3. JSON decoding
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	fmt.Println(req)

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
		Aboutme:     req.Aboutme,
		Type:        req.Type,
		CreatedAt:   req.CreatedAt,
	}

	fmt.Println(user)

	if err := dbFuncs.SaveUserInRegister(user); err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	fmt.Println("Goes here?")

	// 13. Success response
	utils.RespondWithJSON(w, http.StatusCreated, map[string]interface{}{
		"message": "Registration successful",
	})

}

func LogoutHandler(w *http.ResponseWriter, r *http.Request) {

}

func ValidateSessionHandler(w *http.ResponseWriter, r *http.Request) {

}

// GetUser retrieves the username and hashed password for a given email.
