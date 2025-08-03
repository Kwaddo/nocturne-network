package GROUP

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"strings"
)

func CreatePostForGroup(post models.GroupPost) (int, error) {
	stmt := `INSERT INTO group_posts (group_id, content, categories, user_id) VALUES (?, ?, ?, ?)`

	result, err := database.DB.Exec(stmt, post.GroupID, post.Content, strings.Join(post.Categories, ", "), post.UserID)
	if err != nil {
		return 0, err
	}

	postID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(postID), nil
}

func GetAllGroupPosts(groupID, userID, limit, offset int) ([]models.GroupPost, int, error) {
	var totalCount int
	countQuery := `SELECT COUNT(*) FROM group_posts WHERE group_id = ?`
	err := database.DB.QueryRow(countQuery, groupID).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get total post count: %v", err)
	}

	rows, err := database.DB.Query(`
	SELECT 
		p.id,
		p.group_id, 
		p.user_id,
		u.username,
		u.avatar,
		p.content, 
		p.created_at,
		p.categories,
		m.url AS media_url,
		(SELECT COUNT(*) FROM group_comments WHERE group_post_id = p.id) AS comment_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'LIKE') AS like_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'LOVE') AS love_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'HAHA') AS haha_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'WOW') AS wow_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'SAD') AS sad_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'ANGRY') AS angry_count,
		(SELECT reaction FROM group_post_reactions WHERE post_id = p.id AND user_id = ? LIMIT 1) AS viewer_reaction
	FROM group_posts p
	LEFT JOIN users u ON p.user_id = u.id
	LEFT JOIN group_media m ON p.id = m.post_id
	WHERE p.group_id = ?
	ORDER BY p.created_at DESC
	LIMIT ? OFFSET ?`, userID, groupID, limit, offset)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, 0, err
	}
	defer rows.Close()

	var posts []models.GroupPost

	for rows.Next() {
		var post models.GroupPost
		var mediaURL sql.NullString
		var cat string
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int
		var viewerReaction sql.NullString

		err := rows.Scan(
			&post.PostID,
			&post.GroupID,
			&post.UserID,
			&post.Username,
			&post.Avatar,
			&post.Content,
			&post.CreatedAt,
			&cat,
			&mediaURL,
			&post.CommentCount,
			&likeCount,
			&loveCount,
			&hahaCount,
			&wowCount,
			&sadCount,
			&angryCount,
			&viewerReaction,
		)

		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil, 0, err
		}

		if mediaURL.Valid {
			post.Media = mediaURL.String
		}

		if viewerReaction.Valid {
			post.ViewerReaction = viewerReaction.String
		}

		post.Categories = strings.Split(cat, ", ")
		post.Reactions = map[string]int{
			"LIKE":  likeCount,
			"LOVE":  loveCount,
			"HAHA":  hahaCount,
			"WOW":   wowCount,
			"SAD":   sadCount,
			"ANGRY": angryCount,
		}

		posts = append(posts, post)
	}

	if posts == nil {
		return nil, 0, fmt.Errorf("Invalid page number")
	}

	return posts, totalCount, nil

}

func DeleteGroupPost(postID, userID, groupID int) error {
	var mediaPath string

	query := `SELECT url FROM group_media WHERE post_id = ? AND group_id = ?`
	deletePostStmt := `DELETE FROM group_posts WHERE id = ? AND user_id = ? AND group_id = ?`

	if err := database.DB.QueryRow(query, postID, groupID).Scan(&mediaPath); err != nil {
		if err != sql.ErrNoRows {
			return err
		}
	}

	rows, err := database.DB.Exec(deletePostStmt, postID, userID, groupID)
	if err != nil {
		log.Println(err)
		return err
	}

	rowsAffected, err := rows.RowsAffected()
	if err != nil {
		log.Println("Error checking rows affected:", err)
		return err
	}

	if rowsAffected == 0 {
		return fmt.Errorf("post not found!")
	}

	if mediaPath != "" {
		mediaPath = "./internal/database" + mediaPath
		fmt.Println(mediaPath)

		err = os.Remove(mediaPath)
		if err != nil && !os.IsNotExist(err) {
			return fmt.Errorf("failed to delete image: %v", err)
		}
	}

	return nil
}
