package GROUP

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

func CreateGroupComment(comment models.GroupComment) (int, error) {
	// Check if the post exists before inserting the comment
	var exists int
	err := database.DB.QueryRow(`SELECT COUNT(*) FROM group_posts WHERE id = ? AND group_id = ?`, comment.PostID, comment.GroupID).Scan(&exists)
	if err != nil {
		return 0, err
	}
	if exists == 0 {
		return 0, fmt.Errorf("post not found")
	}

	stmt := `INSERT INTO group_comments (group_post_id, user_id, content) VALUES (?, ?, ?)`
	result, err := database.DB.Exec(stmt, comment.PostID, comment.UserID, comment.Content)
	if err != nil {
		return 0, err
	}

	commentID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(commentID), nil
}

func GetAllCommentsForGroupPost(postID, groupID int) ([]models.GroupComment, error) {
	rows, err := database.DB.Query(`
    SELECT 
        c.id, 
        c.group_post_id,
        c.user_id,
        u.username,
        u.avatar,                -- <-- Add this line
        c.content, 
        c.created_at,
        m.url AS media_url,
        (SELECT COUNT(*) FROM group_comment_reactions WHERE comment_id = c.id AND reaction = 'LIKE') AS like_count,
        (SELECT COUNT(*) FROM group_comment_reactions WHERE comment_id = c.id AND reaction = 'LOVE') AS love_count,
        (SELECT COUNT(*) FROM group_comment_reactions WHERE comment_id = c.id AND reaction = 'HAHA') AS haha_count,
        (SELECT COUNT(*) FROM group_comment_reactions WHERE comment_id = c.id AND reaction = 'WOW') AS wow_count,
        (SELECT COUNT(*) FROM group_comment_reactions WHERE comment_id = c.id AND reaction = 'SAD') AS sad_count,
        (SELECT COUNT(*) FROM group_comment_reactions WHERE comment_id = c.id AND reaction = 'ANGRY') AS angry_count
    FROM group_comments c
    JOIN group_posts p ON c.group_post_id = p.id
    LEFT JOIN users u ON c.user_id = u.id
    LEFT JOIN group_media m ON c.id = m.comment_id
    WHERE c.group_post_id = ? AND p.group_id = ?
    ORDER BY c.created_at DESC
    `, postID, groupID)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}

	defer rows.Close()

	var comments []models.GroupComment

	for rows.Next() {
		var comment models.GroupComment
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

		comment.GroupID = groupID

		comments = append(comments, comment)
	}

	if len(comments) == 0 {
		return nil, fmt.Errorf("Post is not found in group")
	}

	return comments, nil
}
