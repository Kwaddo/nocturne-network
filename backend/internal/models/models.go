package models

import "time"

type User struct {
	ID          int       `json:"id"`
	Email       string    `json:"email"`
	Password    string    `json:"-"`
	Session     string    `json:"session,omitempty"`
	FirstName   string    `json:"first_name"`
	LastName    string    `json:"last_name"`
	DateOfBirth time.Time `json:"date_of_birth"`
	Avatar      string    `json:"avatar,omitempty"`
	Username    string    `json:"username"`
	Nickname    string    `json:"nickname,omitempty"`
	AboutMe     string    `json:"about_me,omitempty"`
	Gender      string    `json:"gender"`
	Type        string    `json:"type"`
	CreatedAt   time.Time `json:"created_at"`
}

type Post struct {
	PostID       int            `json:"id"`
	UserID       int            `json:"user_id"`
	Username     string         `json:"username"`
	Content      string         `json:"content"`
	CommentCount int            `json:"comment_count"`
<<<<<<< Updated upstream
	CreatedAt    time.Time      `json:"created_at"`
	Categories   []string       `json:"categories"`
	Media        string         `json:"image"`
=======
	Categories   []string       `json:"categories"`
	Media        string         `json:"media"`
>>>>>>> Stashed changes
	Reactions    map[string]int `json:"reactions"`
	CreatedAt    time.Time      `json:"created_at"`
}

<<<<<<< Updated upstream
type ReactionRequest struct {
    ID         int    `json:"id"`           
    Type       string `json:"type"`         
    Reaction   string `json:"reaction"`    
=======
type Comment struct {
	CommentID int            `json:"id"`
	PostID    int            `json:"post_id"`
	Username  string         `json:"username"`
	Content   string         `json:"content"`
	Media     string         `json:"media"`
	Reactions map[string]int `json:"reactions"`
	CreatedAt time.Time      `json:"created_at"`
>>>>>>> Stashed changes
}
