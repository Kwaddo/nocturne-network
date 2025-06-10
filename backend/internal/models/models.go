package models

import "time"

type User struct {
	ID          int    `json:"id"`
	Email       string `json:"email"`
	Password    string `json:"-"`
	Session     string
	FirstName   string    `json:"first_name"`
	LastName    string    `json:"last_name"`
	DateOfBirth time.Time `json:"date_of_birth"`
	Avatar      string    `json:"avatar"`
	Gender      string    `json:"gender"`
	Username    string    `json:"username"`
	Nickname    string    `json:"nickname"`
	Aboutme     string    `json:"about_me"`
	Type        string    `json:"type"`
	CreatedAt   time.Time `json:"created_at"`
}
