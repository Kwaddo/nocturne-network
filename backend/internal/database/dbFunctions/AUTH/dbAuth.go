package AUTH

import (
	"fmt"
	"log"
	"net/http"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"strings"
	"time"
)

func GetUserInfo(loginInput string) (string, *models.User, error) {
	var user models.User
	var password string

	err := database.DB.QueryRow(`
        SELECT 
            id, email, password, first_name, last_name, 
            date_of_birth, avatar, username, nickname, about_me, 
            gender, type, created_at
        FROM users 
        WHERE email = ? OR username = ?`,
		loginInput, loginInput).Scan(
		&user.ID,
		&user.Email,
		&password,
		// &user.Session,
		&user.FirstName,
		&user.LastName,
		&user.DateOfBirth,
		&user.Avatar,
		&user.Username,
		&user.Nickname,
		&user.AboutMe,
		&user.Gender,
		&user.Type,
		&user.CreatedAt,
	)

	if err != nil {
		return "", nil, err
	}

	return password, &user, nil
}

func GetUserPassHash(userID int) (string, error) {
	var password string

	err := database.DB.QueryRow(`
        SELECT 
            password
        FROM users 
        WHERE id = ?`,
		userID).Scan(
		&password,
	)

	if err != nil {
		return "", err
	}

	return password, nil
}



func SaveUserInRegister(user models.User) error {
	_, err := database.DB.Exec(
		`INSERT INTO users (email, password, first_name, last_name, date_of_birth, avatar, username, nickname, about_me, gender, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		user.Email, user.Password, user.FirstName, user.LastName, user.DateOfBirth, user.Avatar, user.Username, user.Nickname, user.AboutMe, user.Gender, user.CreatedAt,
	)

	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE constraint failed: users.username") {
			return fmt.Errorf("Username already taken")
		} else if strings.Contains(err.Error(), "UNIQUE constraint failed: users.email") {
			return fmt.Errorf("Email already registered")
		} else {
			return fmt.Errorf("Registration failed: %v", err.Error())
		}
	}

	return nil
}

// FetchUserIDBySessionToken retrieves the user ID for a given session token
func GetUserFromSession(r *http.Request) (int, string, error) {
	cookie, err := r.Cookie("session_token")
	if err != nil {
		// fmt.Println("Error retrieving session cookie:", err)
		return 0, "", err
	}

	var username string
	var userID int

	err = database.DB.QueryRow(`SELECT id, username FROM users WHERE session = ?`, cookie.Value).Scan(&userID, &username)
	if err != nil {
		return 0, "", err
	}

	return userID, username, nil
}

func GetUserType(userID int) (string, error) {
	query := `SELECT type FROM users WHERE id = ?`
	var userType string
	err := database.DB.QueryRow(query, userID).Scan(&userType)
	if err != nil {
		return "", err
	}
	return userType, nil
}

func GetUsernameByID(userID int) (string, error) {
	var username string

	err := database.DB.QueryRow(`SELECT username FROM users WHERE id = ?`, userID).Scan(&username)
	if err != nil {
		return "", fmt.Errorf("failed to get username for user ID %d: %v", userID, err)
	}

	return username, nil
}

func GetIDByUsername(username string) (int, error) {
	var userID int

	err := database.DB.QueryRow(`SELECT id FROM users WHERE username = ?`, username).Scan(&userID)
	if err != nil {
		return 0, fmt.Errorf("failed to get username for username %v: %v", username, err)
	}

	return userID, nil
}

func StoreSessionToken(username string, token string) error {
	// Prepare the SQL query to update the user's session token in the users table
	stmt, err := database.DB.Prepare("UPDATE users SET session = ?, session_time = ? WHERE username = ?")
	if err != nil {
		return err
	}

	sessionTime := time.Now().Add(1 * time.Hour) // just to test
	// Execute the prepared statement with the session token and username
	_, err = stmt.Exec(token, sessionTime, username)
	return err
}

func DeleteSessionToken(username string) error {
	// Prepare the SQL query to update the user's session token in the users table
	stmt, err := database.DB.Prepare("UPDATE users SET session = NULL, session_time = NULL WHERE username = ?")
	if err != nil {
		return err
	}
	// Execute the prepared statement with the session token and username
	_, err = stmt.Exec(username)
	return err
}

func CleanupExpiredSessions() {
	for {
		_, err := database.DB.Exec(
			`UPDATE users SET session = NULL, session_time = NULL 
				WHERE session_time < ?`,
			time.Now(),
		)
		if err != nil {
			log.Printf("Session cleanup error: %v", err)
		}

		time.Sleep(1 * time.Minute)
	}
}
