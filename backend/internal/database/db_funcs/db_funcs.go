package dbfuncs

import (
	"database/sql"
	"fmt"
	"net/http"
	"socialnetwork/internal/models"
	"strings"
)

var DB *sql.DB

func SetDB(db *sql.DB) {
	DB = db
}

func GetUserForLogin(loginInput string) (string, string, error) {
	var username, passwordHash string

	err := DB.QueryRow("SELECT username, password_hash FROM users WHERE email = ? OR username = ?", loginInput, loginInput).Scan(&username, &passwordHash)

	if err != nil {
		return "", "", err
	}

	return username, passwordHash, nil
}

func SaveUserInRegister(user models.User) error {
	_, err := DB.Exec(
		`INSERT INTO users (email, password, first_name, last_name, date_of_birth, avatar, username, nickname, about_me, gender, type, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		user.Email, user.Password, user.FirstName, user.LastName, user.DateOfBirth, user.Avatar, user.Username, user.Nickname, user.Aboutme, user.Gender, user.Type, user.CreatedAt,
	)

	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed: USERS.username") {
			return fmt.Errorf("Username already taken")
		} else if strings.Contains(err.Error(), "UNIQUE constraint failed: USERS.email") {
			return fmt.Errorf("Email already registered")
		} else {
			return fmt.Errorf("Registration failed: ",err.Error())
		}
	}

	return nil
}

// FetchUserIDBySessionToken retrieves the user ID for a given session token
func GetUserIDFromSession(r *http.Request) (int, string, error) {
	cookie, err := r.Cookie("session_token")
	if err != nil {
		return 0, "", err
	}

	var username string
	var userID int

	err = DB.QueryRow(`SELECT user_id, username FROM SESSIONS WHERE cookie_value = ?`, cookie.Value).Scan(&userID, &username)
	if err != nil {
		return 0, "", err
	}

	return userID, username, nil
}

func StoreSessionToken(username string, token string) error {
	// Prepare the SQL query to update the user's session token in the users table
	stmt, err := DB.Prepare("UPDATE users SET cookies = ? WHERE username = ?")
	if err != nil {
		return err
	}
	// Execute the prepared statement with the session token and username
	_, err = stmt.Exec(token, username)
	return err
}
