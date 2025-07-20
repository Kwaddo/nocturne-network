package PROFILE

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"strings"
)

func GetUserPosts(userID int) ([]models.Post, error) {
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
	WHERE p.user_id = ? 
	ORDER BY p.created_at DESC
    `, userID)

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

func GetUserReactedPosts(userID int) ([]models.ReactedPost, error) {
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
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comment_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LIKE') AS like_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'LOVE') AS love_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'HAHA') AS haha_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'WOW') AS wow_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'SAD') AS sad_count,
        (SELECT COUNT(*) FROM post_reactions WHERE post_id = p.id AND reaction = 'ANGRY') AS angry_count,
        pr.reaction AS user_reaction  -- Include the user's specific reaction
    FROM posts p
    LEFT JOIN users u ON p.user_id = u.id
    LEFT JOIN media m ON p.id = m.post_id
    JOIN post_reactions pr ON p.id = pr.post_id AND pr.user_id = ?  -- Join with reactions table
    ORDER BY p.created_at DESC
`, userID)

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

func IsFollowing(currentUserID, userID int) (bool, error) {
	var isFollowing bool

	err := database.DB.QueryRow(`
		SELECT EXISTS (
		SELECT 1
		FROM connections
		WHERE from_user_id = ?
			AND to_user_id = ?
			AND status = 'FOLLOWING'
		) AS is_following;
	`, currentUserID, userID).Scan(&isFollowing)

	return isFollowing, err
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

	return &profile, nil
}