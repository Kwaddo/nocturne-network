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
	stmt := `INSERT INTO posts (content, categories, user_id, type) VALUES (?, ?, ?, ?)`

	result, err := database.DB.Exec(stmt, post.Content, strings.Join(post.Categories, ", "), post.UserID, post.PostType)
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

func GetAllPosts(viewerUserID, limit, offset int) ([]models.Post, int, error) {
	var totalCount int
	countQuery := `
	SELECT COUNT(*) FROM posts p
	LEFT JOIN users u ON p.user_id = u.id
	LEFT JOIN connections c
	  ON c.from_user_id = ? AND c.to_user_id = p.user_id AND c.status = 'FOLLOWING'
	WHERE 
	  (
	    u.type != 'PRIVATE'
	    OR p.user_id = ?
	    OR (u.type = 'PRIVATE' AND c.status = 'FOLLOWING')
	  )
	  AND (
	    p.type = 'PUBLIC'
	    OR p.user_id = ?
	    OR (p.type = 'ALMOST PRIVATE' AND c.status = 'FOLLOWING')
	    OR (p.type = 'PRIVATE' AND c.status = 'FOLLOWING' AND c.is_close_friend = true)
	  )
	`

	err := database.DB.QueryRow(countQuery, viewerUserID, viewerUserID, viewerUserID).Scan(&totalCount)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get total post count: %v", err)
	}

	rows, err := database.DB.Query(`
	SELECT 
		p.id, 
		p.user_id,
		u.username,
		u.avatar,
		p.content, 
		p.created_at,
		p.categories,
		m.url AS media_url,
		p.type,
		(SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count,
		(SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LIKE') AS like_count,
		(SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LOVE') AS love_count,
		(SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'HAHA') AS haha_count,
		(SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'WOW') AS wow_count,
		(SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'SAD') AS sad_count,
		(SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'ANGRY') AS angry_count,
		(SELECT reaction FROM post_reactions WHERE post_id = p.id AND user_id = ? LIMIT 1) AS viewer_reaction
	FROM posts p
	LEFT JOIN users u ON p.user_id = u.id
	LEFT JOIN media m ON p.id = m.post_id
	LEFT JOIN connections c
	  ON c.from_user_id = ? AND c.to_user_id = p.user_id AND c.status = 'FOLLOWING'
	WHERE 
	  (
	    u.type != 'PRIVATE'
	    OR p.user_id = ?
	    OR (u.type = 'PRIVATE' AND c.status = 'FOLLOWING')
	  )
	  AND (
	    p.type = 'PUBLIC'
	    OR p.user_id = ?
	    OR (p.type = 'ALMOST PRIVATE' AND c.status = 'FOLLOWING')
	    OR (p.type = 'PRIVATE' AND c.status = 'FOLLOWING' AND c.is_close_friend = true)
	  )
	ORDER BY p.created_at DESC
	LIMIT ? OFFSET ?
	`, viewerUserID, viewerUserID, viewerUserID, viewerUserID, limit, offset)

	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var posts []models.Post
	for rows.Next() {
		var post models.Post
		var mediaURL sql.NullString
		var cat, postType string
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int
		var viewerReaction sql.NullString

		err := rows.Scan(
			&post.PostID,
			&post.UserID,
			&post.Username,
			&post.Avatar,
			&post.Content,
			&post.CreatedAt,
			&cat,
			&mediaURL,
			&postType,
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
			return nil, 0, err
		}

		post.Categories = strings.Split(cat, ", ")
		post.PostType = postType
		if mediaURL.Valid {
			post.Media = mediaURL.String
		}

		if viewerReaction.Valid {
			post.ViewerReaction = viewerReaction.String
		}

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

	fmt.Println("Total posts fetched:", len(posts))

	return posts, totalCount, nil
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
