package dbfuncs

import (
	"database/sql"
	"fmt"
	"os"
	"socialnetwork/internal/models"
	"strings"
)

func CreatePost(post models.Post) (int, error) {
	stmt := `INSERT INTO posts (username, content, categories, user_id, image_path) VALUES (?, ?, ?, ?, ?)`

	result, err := DB.Exec(stmt, post.Username, post.Content, strings.Join(post.Categories, ", "), post.UserID, post.Image)
	if err != nil {
		return 0, err
	}

	postID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(postID), nil
}

func DeletePost(postID, userID int) error {
	var imagePath string

	query := `SELECT image_path FROM posts WHERE id = ? AND user_id = ?`
	err := DB.QueryRow(query, postID, userID).Scan(&imagePath)
	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("post not found or unauthorized")
		}
		return err
	}

	deletePostStmt := `DELETE FROM posts WHERE id = ? AND user_id = ?`
	_, err = DB.Exec(deletePostStmt, postID, userID)
	if err != nil {
		return err
	}

	if imagePath != "" {
		err = os.Remove(imagePath)
		if err != nil && !os.IsNotExist(err) {
			return fmt.Errorf("failed to delete image: %v", err)
		}
	}

	return nil
}

func GetAllPosts() ([]models.Post, error) {
	rows, err := DB.Query(`
	SELECT 
		posts.id, 
		posts.user_id, 
		posts.username, 
		posts.content, 
		posts.created_at,
		posts.categories, 
		posts.image_path,
		(SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id) AS comment_count
	FROM posts 
	ORDER BY posts.created_at DESC`)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}
	defer rows.Close()

	var cat string

	var posts []models.Post

	for rows.Next() {
		var post models.Post
		var imagePath sql.NullString
		err := rows.Scan(
			&post.PostID,
			&post.UserID,
			&post.Username,
			&post.Content,
			&post.CreatedAt,
			&cat,
			&imagePath,
			&post.CommentCount,
			// &post.DislikeCount,
		)

		if imagePath.Valid {
			post.Image = imagePath.String
		} else {
			post.Image = "" // or "uploads/default.jpg" if you want a default image
		}

		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil, err
		}

		post.Categories = strings.Split(cat, ", ")

		posts = append(posts, post)
	}
	return posts, nil
}
