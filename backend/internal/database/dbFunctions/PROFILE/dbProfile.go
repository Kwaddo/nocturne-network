package PROFILE

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"strings"
)

func GetUserPosts(viewerUserID, userID int) ([]models.Post, error) {
	rows, err := database.DB.Query(`
		SELECT 
		p.id, 
		p.user_id,
		u.username,
		u.avatar,
		p.content, 
		p.created_at,
		p.categories,
		p.type,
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
	LEFT JOIN connections c
	  ON c.from_user_id = ? AND c.to_user_id = p.user_id AND c.status = 'FOLLOWING'
	WHERE p.user_id = ? AND (
        (u.type != 'PRIVATE')
        OR (? = p.user_id) -- viewer is owner
        OR (u.type = 'PRIVATE' AND c.status = 'FOLLOWING')
    ) AND (
        p.type = 'PUBLIC'
        OR (? = p.user_id)
        OR (p.type = 'ALMOST PRIVATE' AND c.status = 'FOLLOWING')
        OR (p.type = 'PRIVATE' AND c.status = 'FOLLOWING' AND c.is_close_friend = true)
    )
	ORDER BY p.created_at DESC
    `, viewerUserID, userID, viewerUserID, viewerUserID)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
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
			&post.Avatar,
			&post.Content,
			&post.CreatedAt,
			&post.PostType,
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
			fmt.Println("Error scanning row .:", err)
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

func GetUserReactedPosts(viewerUserID int) ([]models.ReactedPost, error) {
	rows, err := database.DB.Query(`
    SELECT 
        p.id, 
        p.user_id,
        u.username,
        u.avatar,
        p.content, 
        p.created_at,
        p.categories,
        p.type,
        m.url AS media_url,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LIKE') AS like_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LOVE') AS love_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'HAHA') AS haha_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'WOW') AS wow_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'SAD') AS sad_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'ANGRY') AS angry_count,
        pr.reaction AS user_reaction
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN media m ON p.id = m.post_id
    LEFT JOIN connections c
      ON c.from_user_id = ? AND c.to_user_id = p.user_id AND c.status = 'FOLLOWING'
    JOIN post_reactions pr ON p.id = pr.post_id AND pr.user_id = ?
    WHERE (
        (u.type != 'PRIVATE')
        OR (? = p.user_id)
        OR (u.type = 'PRIVATE' AND c.status = 'FOLLOWING')
    ) AND (
        p.type = 'PUBLIC'
        OR (? = p.user_id)
        OR (p.type = 'ALMOST PRIVATE' AND c.status = 'FOLLOWING')
        OR (p.type = 'PRIVATE' AND c.status = 'FOLLOWING' AND c.is_close_friend = true)
    )
    ORDER BY p.created_at DESC
`, viewerUserID, viewerUserID, viewerUserID, viewerUserID)

	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, err
	}
	defer rows.Close()

	var posts []models.ReactedPost

	for rows.Next() {
		var post models.ReactedPost
		var mediaURL sql.NullString
		var cat string
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int
		var userReaction string

		err := rows.Scan(
			&post.PostID,
			&post.UserID,
			&post.Username,
			&post.Avatar,
			&post.Content,
			&post.CreatedAt,
			&post.PostType,
			&cat,
			&mediaURL,
			&post.CommentCount,
			&likeCount,
			&loveCount,
			&hahaCount,
			&wowCount,
			&sadCount,
			&angryCount,
			&userReaction,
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

		post.ReactionType = userReaction

		posts = append(posts, post)
	}

	return posts, nil
}

func GetProfileType(userID int) (string, error) {
	var accountType string

	err := database.DB.QueryRow(`
		SELECT type FROM users WHERE id = ?
	`, userID).Scan(&accountType)

	return accountType, err
}

func IsFollowing(currentUserID, userID int) (string, error) {
	var status string

	err := database.DB.QueryRow(`
        SELECT status
        FROM connections
        WHERE from_user_id = ?
            AND to_user_id = ?
        ORDER BY 
            CASE status
                WHEN 'BLOCKED' THEN 1
                WHEN 'PENDING' THEN 2
                WHEN 'FOLLOWING' THEN 3
                ELSE 4
            END
        LIMIT 1;
    `, currentUserID, userID).Scan(&status)

	if err == sql.ErrNoRows {
		return "NONE", nil
	}
	return status, err
}

func GetProfileUserInfo(userID int) (*models.ProfileUserInfo, error) {
	var profile models.ProfileUserInfo

	err := database.DB.QueryRow(`
        SELECT 
            first_name,
            last_name,
            date_of_birth,
            avatar,
            username,
            nickname,
            about_me,
			type,
            created_at
        FROM users
        WHERE id = ?`,
		userID).Scan(
		&profile.FirstName,
		&profile.LastName,
		&profile.DateOfBirth,
		&profile.Avatar,
		&profile.Username,
		&profile.Nickname,
		&profile.AboutMe,
		&profile.Type,
		&profile.CreatedAt,
	)

	if err != nil {
		return nil, err
	}

	profile.ID = userID

	return &profile, nil
}

func GetUserPasswordHash(userID int) (string, error) {
	var hash string
	err := database.DB.QueryRow("SELECT password FROM users WHERE id = ?", userID).Scan(&hash)
	if err != nil {
		return "", err
	}
	return hash, nil
}

func UpdateUserProfile(userID int, newPasswordHash, nickname, email, aboutMe, avatar, accType string) error {

	var currentNickname, currentEmail, currentAboutMe, currentAvatar, currentType, currentPassword string
	err := database.DB.QueryRow(`SELECT nickname, email, about_me, avatar, type, password FROM users WHERE id = ?`, userID).Scan(
		&currentNickname, &currentEmail, &currentAboutMe, &currentAvatar, &currentType, &currentPassword,
	)
	if err != nil {
		fmt.Println("Error fetching current user profile:", err)
		return err
	}

	if nickname == "" {
		nickname = currentNickname
	}
	if email == "" {
		email = currentEmail
	}
	if avatar == "" {
		avatar = currentAvatar
	}
	if accType == "" {
		accType = currentType
	}
	if newPasswordHash == "" {
		newPasswordHash = currentPassword
	}

	if currentType == "PRIVATE" && accType == "PUBLIC" {
		_, err := database.DB.Exec(`
        DELETE FROM notifications 
        WHERE user_id = ? AND type = 'FOLLOW_REQUEST'
    `, userID)
		if err != nil {
			fmt.Println("Error deleting follow request notifications:", err)

		}

		_, err = database.DB.Exec(`
        UPDATE connections 
        SET status = 'FOLLOWING' 
        WHERE to_user_id = ? AND status = 'PENDING'
    `, userID)
		if err != nil {
			fmt.Println("Error updating pending connections to following:", err)

		}
	}

	_, err = database.DB.Exec(`UPDATE users SET password = ?, nickname = ?, email = ?, about_me = ?, avatar = ?, type = ? WHERE id = ?`,
		newPasswordHash, nickname, email, aboutMe, avatar, accType, userID)
	if err != nil {
		fmt.Println("Error updating user profile:", err)
	}
	return err
}

func SearchUsersByQuery(query string, excludeUserID int) ([]models.ProfileUserInfo, error) {
	rows, err := database.DB.Query(`
        SELECT id, username, avatar
        FROM users
        WHERE username LIKE ? AND id != ?
        LIMIT 5
    `, "%"+query+"%", excludeUserID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []models.ProfileUserInfo
	for rows.Next() {
		var user models.ProfileUserInfo
		err := rows.Scan(&user.ID, &user.Username, &user.Avatar)
		if err != nil {
			return nil, err
		}
		users = append(users, user)
	}
	return users, nil
}
