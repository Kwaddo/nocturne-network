package POST

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"strings"
)

func CreatePost(post models.Post) (int, error) {
	stmt := `INSERT INTO posts (content, categories, user_id) VALUES (?, ?, ?)`

	result, err := database.DB.Exec(stmt, post.Content, strings.Join(post.Categories, ", "), post.UserID)
	if err != nil {
		log.Println(err)
		return 0, err
	}
	
	postID, err := result.LastInsertId()
	if err != nil {
		log.Println(err)
		return 0, err
	}

	return int(postID), nil
}

func InsertMedia(ID int, filePath, fileType, idType string) error {
	var query string

	switch idType {
	case "comment":
		query = "INSERT INTO media (comment_id, type, url) VALUES (?, ?, ?)"
	case "post":
		query = "INSERT INTO media (post_id, type, url) VALUES (?, ?, ?)"
	case "message":
		query = "INSERT INTO media (message_id, type, url) VALUES (?, ?, ?)"
	default:
		return fmt.Errorf("invalid idType: %s", idType)
	}

	stmt, err := database.DB.Prepare(query)
	if err != nil {
		return err
	}
	_, err = stmt.Exec(ID, fileType, filePath)
	return err
}

func DeletePost(postID, userID int) error {
	deletePostStmt := `DELETE FROM posts WHERE id = ? AND user_id = ?`
	_, err := database.DB.Exec(deletePostStmt, postID, userID)
	if err != nil {
		return err
	}

	var mediaPath string

	query := `SELECT url FROM media WHERE post_id = ?`
	err = database.DB.QueryRow(query, postID).Scan(&mediaPath)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil
		}
		return err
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

func GetAllComment(postID int) ([]models.Comment, error) {
	rows, err := database.DB.Query(`
	SELECT 
		c.id, 
		c.post_id,
		c.user_id,
		u.username,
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

func AddReactionToPost(postID int, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM post_reactions WHERE post_id = ? AND user_id = ?`,
		postID, userID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE post_reactions SET reaction = ? WHERE post_id = ? AND user_id = ?`,
			reaction, postID, userID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO post_reactions (post_id, user_id, reaction) VALUES (?, ?, ?)`,
		postID, userID, reaction)
	return err
}

func AddReactionToComment(commentID int, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM comment_reactions WHERE comment_id = ? AND user_id = ?`,
		commentID, userID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE comment_reactions SET reaction = ? WHERE comment_id = ? AND user_id = ?`,
			reaction, commentID, userID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}

	_, err = database.DB.Exec(`INSERT INTO comment_reactions (comment_id, user_id, reaction) VALUES (?, ?, ?)`,
		commentID, userID, reaction)
	return err
}

func CreateComment(comment models.Comment) (int, error) {
	result, err := database.DB.Exec(`INSERT INTO COMMENTS (post_id, user_id, content) VALUES (?, ?, ?)`, comment.PostID, comment.UserID, comment.Username, comment.Content)
	if err != nil {
		return 0, err
	}

	commentID, err := result.LastInsertId()

	if err != nil {
		return 0, err
	}

	return int(commentID), nil
}

func GetAllPosts(limit, offset int) ([]models.Post, int, error) {
	var totalCount int
	countQuery := `SELECT COUNT(*) FROM posts`
	err := database.DB.QueryRow(countQuery).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get total post count: %v", err)
	}

	rows, err := database.DB.Query(`
    SELECT 
        p.id, 
        p.user_id,
        u.username,
        p.content, 
        p.created_at,
        p.categories,
        m.url AS media_url,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LIKE') AS like_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LOVE') AS love_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'HAHA') AS haha_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'WOW') AS wow_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'SAD') AS sad_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'ANGRY') AS angry_count
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN media m ON p.id = m.post_id
    ORDER BY p.created_at DESC
    LIMIT ? OFFSET ?`, limit, offset)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, 0, err
	}
	defer rows.Close()

	var posts []models.Post

	for rows.Next() {
		var post models.Post
		var mediaURL sql.NullString
		var cat string
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int

		err := rows.Scan(
			&post.PostID,
			&post.UserID,
			&post.Username,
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
		)

		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil, 0, err
		}

		if mediaURL.Valid {
			post.Media = mediaURL.String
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

	return posts, totalCount, nil
}
