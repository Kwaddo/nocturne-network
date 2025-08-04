package models

import (
	"os"
	"time"
)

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

type ProfileUserInfo struct {
	ID          int       `json:"id"`
	FirstName   string    `json:"first_name"`
	LastName    string    `json:"last_name"`
	DateOfBirth time.Time `json:"date_of_birth"`
	Avatar      string    `json:"avatar,omitempty"`
	Username    string    `json:"username"`
	Nickname    string    `json:"nickname,omitempty"`
	AboutMe     string    `json:"about_me,omitempty"`
	Type        string    `json:"type"`
	CreatedAt   time.Time `json:"created_at"`
}

type Post struct {
	PostID         int            `json:"id"`
	UserID         int            `json:"user_id"`
	Username       string         `json:"username"`
	Avatar         string         `json:"avatar"`
	Content        string         `json:"content"`
	CommentCount   int            `json:"comment_count"`
	Categories     []string       `json:"categories"`
	Media          string         `json:"media"`
	Reactions      map[string]int `json:"reactions"`
	CreatedAt      time.Time      `json:"created_at"`
	PostType       string         `json:"post_type"`
	ViewerReaction string         `json:"viewer_reaction,omitempty"`
}

type ReactedPost struct {
	PostID       int            `json:"id"`
	UserID       int            `json:"user_id"`
	Username     string         `json:"username"`
	Avatar       string         `json:"avatar"`
	Content      string         `json:"content"`
	CommentCount int            `json:"comment_count"`
	Categories   []string       `json:"categories"`
	Media        string         `json:"media"`
	Reactions    map[string]int `json:"reactions"`
	ReactionType string         `json:"reaction_type"`
	CreatedAt    time.Time      `json:"created_at"`
	PostType     string         `json:"post_type"`
}

type GroupPost struct {
	PostID         int            `json:"id"`
	GroupID        int            `json:"group_id"`
	UserID         int            `json:"user_id"`
	Username       string         `json:"username"`
	Avatar         string         `json:"avatar"`
	Content        string         `json:"content"`
	CreatedAt      time.Time      `json:"created_at"`
	CommentCount   int            `json:"comment_count"`
	Categories     []string       `json:"categories"`
	Media          string         `json:"media,omitempty"`
	Reactions      map[string]int `json:"reactions"`
	ViewerReaction string         `json:"viewer_reaction,omitempty"`
}

type ReactionRequest struct {
	ID       int    `json:"id"`
	Type     string `json:"type"`
	Reaction string `json:"reaction"`
}

type GroupReactionRequest struct {
	GroupID  int    `json:"group_id"`
	ID       int    `json:"id"`
	Type     string `json:"type"`
	Reaction string `json:"reaction"`
}

type Comment struct {
	ID         int            `json:"id"`
	PostID     int            `json:"post_id"`
	UserID     int            `json:"user_id"`
	UserAvatar string         `json:"avatar,omitempty"`
	Username   string         `json:"username"`
	Content    string         `json:"content"`
	CreatedAt  time.Time      `json:"created_at"`
	Media      string         `json:"media,omitempty"`
	Reactions  map[string]int `json:"reactions"`
}

type GroupComment struct {
	GroupID    int            `json:"group_id"`
	ID         int            `json:"id"`
	PostID     int            `json:"post_id"`
	UserID     int            `json:"user_id"`
	UserAvatar string         `json:"avatar,omitempty"`
	Username   string         `json:"username"`
	Content    string         `json:"content"`
	CreatedAt  time.Time      `json:"created_at"`
	Media      string         `json:"media,omitempty"`
	Reactions  map[string]int `json:"reactions"`
}

type UserWithLastMessage struct {
	UserID          int
	Username        string
	Avatar          string
	LastMessageTime *time.Time
	LastMessage     string
}

type UserListEntry struct {
	UserID          int        `json:"user_id"`
	GroupID         *int       `json:"group_id,omitempty"`
	Avatar          string     `json:"avatar"`
	Username        string     `json:"username"`
	Online          bool       `json:"online"`
	LastMessageTime *time.Time `json:"lastMessageTime,omitempty"`
	LastMessage     string     `json:"lastMessage,omitempty"`
}

type WSMessage struct {
	Type      string `json:"type"`
	From      int    `json:"from"`
	To        int    `json:"to"`
	Text      string `json:"text,omitempty"`
	Timestamp string `json:"timestamp,omitempty"`
	Avatar    string `json:"avatar,omitempty"`
	Username  string `json:"username,omitempty"`
	IsTyping  bool   `json:"isTyping,omitempty"`
	HasSent   bool   `json:"hasSent,omitempty"`
}

type Group struct {
	ID          int       `json:"id"`
	LeaderID    int       `json:"leader_id"`
	Leader      string    `json:"leader"`
	Title       string    `json:"title"`
	Description string    `json:"description,omitempty"`
	Avatar      string    `json:"avatar,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

type Pagination struct {
	CurrentPage int  `json:"current_page"`
	TotalPages  int  `json:"total_pages"`
	TotalCount  int  `json:"total_Count"`
	HasNext     bool `json:"has_next"`
}

type GroupInfo struct {
	Members  []GroupMember `json:"members,omitempty"`
	Messages []GroupChat   `json:"messages,omitempty"`
}

type GroupMember struct {
	MemberID int       `json:"id"`
	Username string    `json:"username"`
	Avatar   string    `json:"avatar,omitempty"`
	JoinedAt time.Time `json:"joined_at"`
	IsLeader bool      `json:"is_leader"`
}

type GroupMessage struct {
	Type      string `json:"type"`
	From      int    `json:"from"`
	Text      string `json:"text,omitempty"`
	Timestamp string `json:"timestamp,omitempty"`
	IsTyping  bool   `json:"isTyping,omitempty"`
}

type GroupChat struct {
	ID        int       `json:"id"`
	GroupID   int       `json:"to"`
	SenderID  int       `json:"from"`
	Username  string    `json:"username"`
	Content   string    `json:"text"`
	CreatedAt time.Time `json:"timestamp"`
	Avatar    string    `json:"avatar,omitempty"`
}

type Media struct {
	MediaPath string
	SavePath  string
	FileType  string
	TempFile  *os.File
}

type Notification struct {
	ID             int       `json:"id"`
	UserID         int       `json:"user_id"`
	FromUserID     *int      `json:"from_user_id"`
	FromUsername   string    `json:"from_username"`
	FromUserAvatar string    `json:"from_user_avatar"`
	Type           string    `json:"type"`
	PostID         *int      `json:"post_id"`
	CommentID      *int      `json:"comment_id"`
	MessageID      *int      `json:"message_id"`
	GroupID        *int      `json:"group_id"`
	Seen           bool      `json:"seen"`
	CreatedAt      time.Time `json:"created_at"`
	Accepted       *bool     `json:"accepted,omitempty"`
}

type FollowRequests struct {
	ID           int       `json:"id"`
	FromUserID   int       `json:"from_user_id"`
	FromUsername string    `json:"from_username"`
	ToUserID     int       `json:"to_user_id"`
	ToUsername   string    `json:"to_username"`
	CreatedAt    time.Time `json:"created_at"`
	Status       string    `json:"status"` // "pending", "accepted", "rejected"
}

type FollowingList struct {
	ID           int    `json:"id"`
	ToUserID     int    `json:"to_user_id"`
	ToUsername   string `json:"to_username"`
	ToUserAvatar string `json:"to_user_avatar"`
	CreatedAt    string `json:"created_at"`
}

type FollowersList struct {
	ID             int    `json:"id"`
	FromUserID     int    `json:"from_user_id"`
	FromUsername   string `json:"from_username"`
	FromUserAvatar string `json:"from_user_avatar"`
	CreatedAt      string `json:"created_at"`
	IsCloseFriend  bool   `json:"is_close_friend"`
}

type GroupEvent struct {
	ID             int            `json:"id"`
	UserID         int            `json:"user_id"`
	GroupID        int            `json:"group_id"`
	Title          string         `json:"title"`
	Description    string         `json:"description"`
	Time           time.Time      `json:"time"`
	CreatedAt      time.Time      `json:"created_at"`
	Reactions      map[string]int `json:"reactions"`
	ViewerReaction string         `json:"viewer_reaction,omitempty"`
}
