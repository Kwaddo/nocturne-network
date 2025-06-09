package auth

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/gofrs/uuid"
	"golang.org/x/crypto/bcrypt"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == "POST" {
		if err := r.ParseForm(); err != nil {
			WriteJSONError(w, "Invalid form data", http.StatusBadRequest)
			return
		}

		loginInput, password := r.FormValue("username"), r.FormValue("password")
		if len(loginInput) > 50 || len(password) > 50 || len(loginInput) < 3 || len(password) < 8 {
			WriteJSONError(w, "Username/email must be between 3-50 characters and password between 8-50 characters", http.StatusBadRequest)
			return
		}
		if loginInput == "" || password == "" {
			WriteJSONError(w, "All fields are required", http.StatusBadRequest)
			return
		}

		var username, storedHashedPassword string
		var err error

		// Try to fetch by email or username
		username, storedHashedPassword, err = GetUser(loginInput)
		if err != nil {
			WriteJSONError(w, "Invalid Credentials", http.StatusUnauthorized)
			return
		}
		if err != nil || bcrypt.CompareHashAndPassword([]byte(storedHashedPassword), []byte(password)) != nil {
			WriteJSONError(w, "Invalid username/email or password", http.StatusUnauthorized)
			return
		}

		sessionToken, err := uuid.NewV4()
		if err != nil {
			WriteJSONError(w, "Error creating session", http.StatusInternalServerError)
			return
		}
		err = StoreSessionToken(username, sessionToken.String())
		if err != nil {
			WriteJSONError(w, "Error storing session", http.StatusInternalServerError)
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
		WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
	}
}

func RegisterHandler(w *http.ResponseWriter, r *http.Request) {

}

func LogoutHandler(w *http.ResponseWriter, r *http.Request) {

}

func ValidateSessionHandler(w *http.ResponseWriter, r *http.Request) {

}

type ErrorResponse struct {
	Message string `json:"message,omitempty"`
	Code    int    `json:"code"`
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

// GetUser retrieves the username and hashed password for a given email.
func GetUser(loginInput string) (string, string, error) {
	var username, passwordHash string
	err := db.QueryRow("SELECT username, password_hash FROM users WHERE email = ? OR username = ?", loginInput, loginInput).Scan(&username, &passwordHash)
	if err != nil {
		return "", "", err
	}
	return username, passwordHash, nil
}

// FetchUserIDBySessionToken retrieves the user ID for a given session token
func FetchUsernameByUserID(id int) (string, error) {
	var username string
	err := db.QueryRow("SELECT username FROM users WHERE id = ?", id).Scan(&username)
	if err != nil {
		return "", err
	}
	return username, nil
}

func FetchUserByUsername(username string) (string, error) {
	var userID int
	var passwordHash string
	err := db.QueryRow("SELECT id, password_hash FROM users WHERE username = ?", username).Scan(&userID, &passwordHash)
	if err != nil {
		return "", err
	}
	return passwordHash, nil
}

func StoreSessionToken(username string, token string) error {
	// Prepare the SQL query to update the user's session token in the users table
	stmt, err := db.Prepare("UPDATE users SET cookies = ? WHERE username = ?")
	if err != nil {
		return err
	}
	// Execute the prepared statement with the session token and username
	_, err = stmt.Exec(token, username)
	return err
}
