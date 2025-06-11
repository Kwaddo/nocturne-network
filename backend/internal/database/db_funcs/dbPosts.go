package dbfuncs

import (
	"socialnetwork/internal/models"
	"strings"
)

func Create(post models.Post) (int, error) {
	stmt := `INSERT INTO posts (username, content, categories, user_id, image_path) VALUES (?, ?, ?, ?, ?)`

	result, err := DB.Exec(stmt, post.Username, post.Content, strings.Join(post.Categories, ", "), post.UserID, post.Image)
	if err != nil {
		return 0, err
	}

	postID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	// Optionally store it back in the struct
	return int(postID), nil
}
