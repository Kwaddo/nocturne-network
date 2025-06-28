package GROUP

import (
	"database/sql"
	"fmt"
	"os"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"strings"
)

func CreateGroup(group models.Group) (int, error) {
	stmt := `INSERT INTO groups (leader, type, title, description, avatar) VALUES (?, ?, ?, ?, ?, ?)`
	result, err := database.DB.Exec(stmt, group.Leader, group.Type, group.Title, group.Description, group.Avatar)
	if err != nil {
		return 0, err
	}

	groupID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(groupID), nil

}

func DeleteGroup(groupID, userID int) error {
	stmt := `DELETE FROM groups WHERE id = ? AND leader = ?`
	_, err := database.DB.Exec(stmt, groupID, userID)
	if err != nil {
		return err
	}
	return nil
}

func GetAllGroups() ([]models.Group, error) {
	stmt := `SELECT id, leader, type, title, description, avatar FROM groups`
	rows, err := database.DB.Query(stmt)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.Leader, &group.Type, &group.Title, &group.Description, &group.Avatar); err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	return groups, nil
}

func GetMyGroups(userID int) ([]models.Group, error) {
	stmt := `
        SELECT g.id, g.leader_id, g.type, g.title, g.description, g.avatar_url
        FROM groups g
        LEFT JOIN group_members gm ON g.id = gm.group_id
        WHERE g.leader_id = ? OR gm.user_id = ?
        GROUP BY g.id
    `
	rows, err := database.DB.Query(stmt, userID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.ID, &group.Leader, &group.Type, &group.Title, &group.Description, &group.Avatar); err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	return groups, nil
}

func AddMemberToGroup(groupID int, userID int, role string) error {
	if role == "" {
		role = "MEMBER"
	}
	stmt := `INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)`
	_, err := database.DB.Exec(stmt, groupID, userID, role)
	return err
}

func RemoveMemberFromGroup(groupID int, userID int) error {
	stmt := `DELETE FROM group_members WHERE group_id = ? AND user_id = ?`
	_, err := database.DB.Exec(stmt, groupID, userID)
	return err
}

func CreatePostForGroup(groupID, post models.GroupPost) (int, error) {
	stmt := `INSERT INTO group_posts (group_id, content, categories, user_id) VALUES (?, ?, ?)`

	result, err := database.DB.Exec(stmt, groupID, post.Content, strings.Join(post.Categories, ", "), post.UserID)
	if err != nil {
		return 0, err
	}

	postID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(postID), nil
}

func GetAllGroupPosts(groupID int) ([]models.GroupPost, error) {
	rows, err := database.DB.Query(`
	SELECT 
		p.id,
		p.group_id, 
		p.user_id,
		u.username,
		p.content, 
		p.created_at,
		p.categories,
		m.url AS media_url,
		(SELECT COUNT(*) FROM group_comments WHERE post_id = p.id) AS comment_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'LIKE') AS like_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'LOVE') AS love_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'HAHA') AS haha_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'WOW') AS wow_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'SAD') AS sad_count,
		(SELECT COUNT(*) FROM group_post_reactions WHERE post_id = p.id AND reaction = 'ANGRY') AS angry_count
	FROM group_posts p
	LEFT JOIN users u ON p.user_id = u.id
	LEFT JOIN group_media m ON p.id = m.post_id
	ORDER BY p.created_at DESC`)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}
	defer rows.Close()

	var posts []models.GroupPost

	for rows.Next() {
		var post models.GroupPost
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
			return nil, err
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
	return posts, nil

}

func DeleteGroupPost(postID, userID, groupID int) error {
	deletePostStmt := `DELETE FROM group_posts WHERE id = ? AND user_id = ? AND group_id = ?`
	_, err := database.DB.Exec(deletePostStmt, postID, userID, groupID)
	if err != nil {
		return err
	}

	var mediaPath string

	query := `SELECT url FROM group_media WHERE post_id = ? AND group_id = ?`
	err = database.DB.QueryRow(query, postID, groupID).Scan(&mediaPath)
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

func GetAllCommentsForGroupPost(postID, groupID int) ([]models.GroupComment, error) {
	rows, err := database.DB.Query(`
	SELECT 
		c.id, 
		c.post_id,
		c.user_id,
		u.username,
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
	LEFT JOIN users u ON c.user_id = u.id
	LEFT JOIN group_media m ON c.id = m.comment_id  -- Optional: only if you allow media on comments
	WHERE c.post_id = ? AND c.group_id = ?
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

func AddReactionToGroupPost(postID, groupID, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_post_reactions WHERE post_id = ? AND user_id = ? AND group_id = ?`,
		postID, userID, groupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_post_reactions SET reaction = ? WHERE post_id = ? AND user_id = ? AND group_id = ?`,
			reaction, postID, userID, groupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_post_reactions (post_id, user_id, reaction) VALUES (?, ?, ?)`,
		postID, userID, reaction)
	return err
}

func AddReactionToGroupComment(commentID, groupID, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_comment_reactions WHERE comment_id = ? AND user_id = ? AND group_id = ?`,
		commentID, userID, groupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_comment_reactions SET reaction = ? WHERE comment_id = ? AND user_id = ? AND group_id = ?`,
			reaction, commentID, userID, groupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}

	_, err = database.DB.Exec(`INSERT INTO group_comment_reactions (comment_id, user_id, reaction) VALUES (?, ?, ?)`,
		commentID, userID, reaction)
	return err
}

func AddReactionToGroupMessage(messageID, groupID, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_message_reactions WHERE message_id = ? AND user_id = ? AND group_id = ?`,
		messageID, userID, groupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_message_reactions SET reaction = ? WHERE message_id = ? AND user_id = ? AND group_id = ?`,
			reaction, messageID, userID, groupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}

	_, err = database.DB.Exec(`INSERT INTO group_message_reactions (message_id, user_id, reaction) VALUES (?, ?, ?)`,
		messageID, userID, reaction)
	return err
}

func CreateGroupComment(userID int, comment models.GroupComment) (int, error) {
	stmt := `INSERT INTO group_comments (group_id, post_id, user_id, content) VALUES (?, ?, ?, ?)`
	result, err := database.DB.Exec(stmt, comment.GroupID, comment.PostID, userID, comment.Content)
	if err != nil {
		return 0, err
	}

	commentID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(commentID), nil
}

func GetAllGroupMessages(groupID int) ([]models.GroupChat, error) {
	stmt := `
	SELECT 
		m.id, 
		m.user_id, 
		u.username, 
		m.content, 
		m.created_at,
		m.media_url,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'LIKE') AS like_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'LOVE') AS love_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'HAHA') AS haha_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'WOW') AS wow_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'SAD') AS sad_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'ANGRY') AS angry_count
	FROM group_messages m
	JOIN users u ON m.user_id = u.id
	JOIN group_media gm ON gm.message_id = m.id
	WHERE m.group_id = ?
	ORDER BY m.created_at DESC`

	rows, err := database.DB.Query(stmt)
	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}
	defer rows.Close()

	var messages []models.GroupChat

	for rows.Next() {
		var message models.GroupChat
		var mediaURL sql.NullString
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int

		err := rows.Scan(
			&message.ID,
			&message.SenderID,
			&message.Username,
			&message.Content,
			&message.CreatedAt,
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
			message.Media = mediaURL.String
		}

		message.Reactions = map[string]int{
			"LIKE":  likeCount,
			"LOVE":  loveCount,
			"HAHA":  hahaCount,
			"WOW":   wowCount,
			"SAD":   sadCount,
			"ANGRY": angryCount,
		}

		messages = append(messages, message)
	}

	return messages, nil
}

func InsertGroupMedia(ID, groupID int, filePath, fileType, idType string) error {
	var query string

	switch idType {
	case "comment":
		query = "INSERT INTO group_media (group_id, comment_id, type, url) VALUES (?, ?, ?, ?)"
	case "post":
		query = "INSERT INTO group_media (group_id, post_id, type, url) VALUES (?, ?, ?, ?)"
	case "message":
		query = "INSERT INTO group_media (group_id, message_id, type, url) VALUES (?, ?, ?, ?)"
	}

	stmt, err := database.DB.Prepare(query)
	if err != nil {
		return err
	}
	_, err = stmt.Exec(ID, fileType, filePath)
	return err
}
