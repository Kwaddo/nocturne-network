package POST

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

func CreateComment(comment models.Comment) (int, error) {
	result, err := database.DB.Exec(`INSERT INTO COMMENTS (post_id, user_id, content) VALUES (?, ?, ?)`, comment.PostID, comment.UserID, comment.Content)
	if err != nil {
		return 0, err
	}

	commentID, err := result.LastInsertId()

	if err != nil {
		return 0, err
	}

	return int(commentID), nil
}

func GetAllComment(postID int) ([]models.Comment, error) {
	rows, err := database.DB.Query(`
	SELECT 
		c.id, 
		c.post_id,
		c.user_id,
		u.username,
		u.avatar,
		c.content, 
		c.created_at,
		m.url AS media_url,
		(SELECT COUNT(*) FROM comment_reactions WHERE comment_id = c.id AND reaction = 'LIKE') AS like_count,
		(SELECT COUNT(*) FROM comment_reactions WHERE comment_id = c.id AND reaction = 'LOVE') AS love_count,
		(SELECT COUNT(*) FROM comment_reactions WHERE comment_id = c.id AND reaction = 'HAHA') AS haha_count,
		(SELECT COUNT(*) FROM comment_reactions WHERE comment_id = c.id AND reaction = 'WOW') AS wow_count,
		(SELECT COUNT(*) FROM comment_reactions WHERE comment_id = c.id AND reaction = 'SAD') AS sad_count,
		(SELECT COUNT(*) FROM comment_reactions WHERE comment_id = c.id AND reaction = 'ANGRY') AS angry_count
	FROM comments c
	LEFT JOIN users u ON c.user_id = u.id
	LEFT JOIN media m ON c.id = m.comment_id  -- Optional: only if you allow media on comments
	WHERE c.post_id = ?
	ORDER BY c.created_at DESC
	`, postID)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}
	defer rows.Close()

	var comments []models.Comment

	for rows.Next() {
		var comment models.Comment
		var mediaURL sql.NullString
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int

		err := rows.Scan(
			&comment.ID,
			&comment.PostID,
			&comment.UserID,
			&comment.Username,
			&comment.UserAvatar,
			&comment.Content,
			&comment.CreatedAt,
			&mediaURL,
			&likeCount,
			&loveCount,
			&hahaCount,
			&wowCount,
			&sadCount,
			&angryCount,
		)

		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil, err
		}

		if mediaURL.Valid {
			comment.Media = mediaURL.String
		}

		comment.Reactions = map[string]int{
			"LIKE":  likeCount,
			"LOVE":  loveCount,
			"HAHA":  hahaCount,
			"WOW":   wowCount,
			"SAD":   sadCount,
			"ANGRY": angryCount,
		}

		comments = append(comments, comment)
	}

	return comments, nil
}
