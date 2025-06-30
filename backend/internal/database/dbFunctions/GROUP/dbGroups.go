package GROUP

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"socialnetwork/internal/database"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/models"
	"strings"
)

func CreateGroup(group models.Group) (int, error) {
	stmt1 := `SELECT COUNT(*) FROM groups WHERE title = ? AND leader_id = ? `

	var rowsCount int

	err := database.DB.QueryRow(stmt1, group.Title, group.LeaderID).Scan(&rowsCount)
	if err != nil || rowsCount > 0 {
		return 0, fmt.Errorf("Group Already Created!")

	}

	stmt := `INSERT INTO groups (leader_id, title, description, avatar_url) VALUES (?, ?, ?, ?)`
	result, err := database.DB.Exec(stmt, group.LeaderID, group.Title, group.Description, group.Avatar)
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
	var mediaPath string

	query := `SELECT avatar_url FROM groups WHERE id = ?`
	err := database.DB.QueryRow(query, groupID).Scan(&mediaPath)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil
		}
		return err
	}

	stmt := `DELETE FROM groups WHERE id = ? AND leader_id = ?`
	_, err = database.DB.Exec(stmt, groupID, userID)
	if err != nil {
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

func GetAllGroups() ([]models.Group, error) {
	stmt := `SELECT id, leader_id, title, description, avatar_url, created_at FROM groups`
	rows, err := database.DB.Query(stmt)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.ID, &group.LeaderID, &group.Title, &group.Description, &group.Avatar, &group.CreatedAt); err != nil {
			log.Println(err)
			return nil, err
		}

		leaderUsername, err := AUTH.GetUsernameByID(group.LeaderID)
		if err != nil {
			return nil, err
		}

		group.Leader = leaderUsername

		groups = append(groups, group)
	}

	return groups, nil
}

func GetGroupInfo(groupID int) (models.GroupInfo, error) {
	members, err := GetAllGroupMembers(groupID)
	if err != nil {
		return models.GroupInfo{}, err
	}

	posts, err := GetAllGroupPosts(groupID)
	if err != nil {
		return models.GroupInfo{}, err
	}

	messages, err := GetAllGroupMessages(groupID)

	if err != nil {
		return models.GroupInfo{}, err
	}

	return models.GroupInfo{
		Members:  members,
		Posts:    posts,
		Messages: messages,
	}, nil
}

func GetAllGroupMembers(groupID int) ([]models.GroupMember, error) {
	memberStmt := `SELECT gm.user_id, u.username, gm.joined_at FROM group_members gm LEFT JOIN users u ON gm.user_id = u.id WHERE gm.group_id = ?`
	memebersRows, err := database.DB.Query(memberStmt, groupID)
	if err != nil {
		log.Println(err)
		return nil, err
	}

	var members []models.GroupMember
	for memebersRows.Next() {
		var member models.GroupMember
		if err := memebersRows.Scan(&member.MemberID, &member.MemberUsername, &member.JoinedAt); err != nil {
			log.Println(err)
			return nil, err
		}

		memebersRows.Close()

		members = append(members, member)
	}

	return members, nil
}

func GetMyGroups(userID int) ([]models.Group, error) {
	stmt := `
        SELECT g.id, g.leader_id, g.title, g.description, g.avatar_url
        FROM groups g
        LEFT JOIN group_members gm ON g.id = gm.group_id
        WHERE g.leader_id = ? OR gm.user_id = ?
        GROUP BY g.id
    `
	rows, err := database.DB.Query(stmt, userID, userID)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.ID, &group.Leader, &group.Title, &group.Description, &group.Avatar); err != nil {
			log.Println(err)
			return nil, err
		}

		leaderUsername, err := AUTH.GetUsernameByID(group.LeaderID)
		if err != nil {
			return nil, err
		}

		group.Leader = leaderUsername

		groups = append(groups, group)
	}

	return groups, nil
}

func GetGroupLeader(groupID int) (int, error) {
	var leaderID int
	err := database.DB.QueryRow("SELECT leader_id FROM groups WHERE id = ?", groupID).Scan(&leaderID)
	if err != nil {
		return 0, err
	}
	return leaderID, nil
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

func CreatePostForGroup(groupID int, post models.GroupPost) (int, error) {
	stmt := `INSERT INTO group_posts (group_id, content, categories, user_id) VALUES (?, ?, ?, ?)`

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
			&post.GroupID,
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

	log.Println(postID, userID, groupID)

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

func GetAllCommentsForGroupPost(postID, groupID int) ([]models.GroupComment, error) {
	rows, err := database.DB.Query(`
    SELECT 
        c.id, 
        c.group_post_id,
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

	if len(comments) == 0 {
		return nil, fmt.Errorf("Post is not found in group")
	}

	return comments, nil
}

func AddReactionToGroupPost(req models.GroupReactionRequest, userID int) error {
	var exists int
	err := database.DB.QueryRow(`SELECT COUNT(*) FROM group_posts WHERE id = ? AND group_id = ?`, req.ID, req.GroupID).Scan(&exists)
	if err != nil {
		return err
	}
	if exists == 0 {
		return fmt.Errorf("post not found")
	}

	var existingReaction string
	err = database.DB.QueryRow(`SELECT reaction FROM group_post_reactions WHERE post_id = ? AND user_id = ? AND group_id = ?`,
		req.ID, userID, req.GroupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_post_reactions SET reaction = ? WHERE post_id = ? AND user_id = ? AND group_id = ?`,
			req.Reaction, req.ID, userID, req.GroupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_post_reactions (post_id, user_id, reaction, group_id) VALUES (?, ?, ?, ?)`,
		req.ID, userID, req.Reaction, req.GroupID)
	return err
}



func AddReactionToGroupComment(req models.GroupReactionRequest, userID int) error {
	var exists int
	err := database.DB.QueryRow(`
		SELECT COUNT(*) 
		FROM group_comments gc
		JOIN group_posts gp ON gc.group_post_id = gp.id
		WHERE gc.id = ? AND gp.group_id = ?`, req.ID, req.GroupID).Scan(&exists)
	if err != nil {
		return err
	}
	if exists == 0 {
		return fmt.Errorf("comment not found")
	}

	var existingReaction string
	err = database.DB.QueryRow(`SELECT reaction FROM group_comment_reactions WHERE comment_id = ? AND user_id = ? AND group_id = ?`,
		req.ID, userID, req.GroupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_comment_reactions SET reaction = ? WHERE comment_id = ? AND user_id = ? AND group_id = ?`,
			req.Reaction, req.ID, userID, req.GroupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_comment_reactions (comment_id, user_id, reaction, group_id) VALUES (?, ?, ?, ?)`,
		req.ID, userID, req.Reaction, req.GroupID)
	return err
}

func AddReactionToGroupMessage(req models.GroupReactionRequest, userID int) error {
	// Check if the message exists
	var exists int
	err := database.DB.QueryRow(`SELECT COUNT(*) FROM group_messages WHERE id = ? AND group_id = ?`, req.ID, req.GroupID).Scan(&exists)
	if err != nil {
		return err
	}
	if exists == 0 {
		return fmt.Errorf("message not found")
	}

	var existingReaction string
	err = database.DB.QueryRow(`SELECT reaction FROM group_message_reactions WHERE message_id = ? AND user_id = ? AND group_id = ?`,
		req.ID, userID, req.GroupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_message_reactions SET reaction = ? WHERE message_id = ? AND user_id = ? AND group_id = ?`,
			req.Reaction, req.ID, userID, req.GroupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_message_reactions (message_id, user_id, reaction, group_id) VALUES (?, ?, ?, ?)`,
		req.ID, userID, req.Reaction, req.GroupID)
	return err
}

func CreateGroupComment(comment models.GroupComment) (int, error) {
	// Check if the post exists before inserting the comment
	var exists int
	err := database.DB.QueryRow(`SELECT COUNT(*) FROM group_posts WHERE id = ?`, comment.PostID).Scan(&exists)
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

func GetAllGroupMessages(groupID int) ([]models.GroupChat, error) {
	stmt := `
	SELECT 
		m.id, 
		m.user_id, 
		u.username, 
		m.content, 
		m.sent_at,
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
	ORDER BY m.sent_at DESC`

	rows, err := database.DB.Query(stmt, groupID)
	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}
	defer rows.Close()

	var messages []models.GroupChat

	for rows.Next() {
		var message models.GroupChat
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int

		err := rows.Scan(
			&message.ID,
			&message.SenderID,
			&message.Username,
			&message.Content,
			&message.CreatedAt,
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
