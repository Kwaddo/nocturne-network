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