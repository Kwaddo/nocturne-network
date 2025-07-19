package CONNECTIONS

import (
	"socialnetwork/internal/database"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/models"
)

func GetFollowingList(userID int) ([]models.FollowingList, error) {
	query := `
		SELECT 
			c.id,
			c.from_user_id,
			u_from.username AS from_username,
			u_from.avatar AS from_avatar,
			c.to_user_id,
			u_to.username AS to_username,
			u_to.avatar AS to_avatar,
			c.created_at
		FROM connections c
		JOIN users u_from ON c.from_user_id = u_from.id
		JOIN users u_to ON c.to_user_id = u_to.id
		WHERE c.from_user_id = ?
		AND c.status = 'FOLLOWING'
		ORDER BY c.created_at DESC
	`
	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var followingList []models.FollowingList
	for rows.Next() {
		var follow models.FollowingList
		if err := rows.Scan(
			&follow.ID,
			&follow.FromUserID,
			&follow.FromUsername,
			&follow.FromUserAvatar,
			&follow.ToUserID,
			&follow.ToUsername,
			&follow.ToUserAvatar,
			&follow.CreatedAt,
		); err != nil {
			return nil, err
		}
		followingList = append(followingList, follow)
	}
	return followingList, nil
}

func GetFollowingCount(userID int) (int, error) {
	var followingCount int
	err := database.DB.QueryRow(`
		SELECT 
			COUNT(*) AS following_count
		FROM connections c
		WHERE c.from_user_id = ?
		AND c.status = 'FOLLOWING'
	`, userID).Scan(&followingCount)

	return followingCount, err
}

func GetFollowers(userID int) ([]models.FollowingList, error) {
	query := `
		SELECT 
			c.id,
			c.to_user_id,
			u_to.username AS to_username,
			u_to.avatar AS to_avatar,
			c.from_user_id,
			u_from.username AS from_username,
			u_from.avatar AS from_avatar,
			c.created_at
		FROM connections c
		JOIN users u_from ON c.from_user_id = u_from.id
		JOIN users u_to ON c.to_user_id = u_to.id
		WHERE c.to_user_id = ?
		AND c.status = 'FOLLOWING'
		ORDER BY c.created_at DESC
	`
	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var followersList []models.FollowingList
	for rows.Next() {
		var follow models.FollowingList
		if err := rows.Scan(
			&follow.ID,
			&follow.ToUserID,
			&follow.ToUsername,
			&follow.ToUserAvatar,
			&follow.FromUserID,
			&follow.FromUsername,
			&follow.FromUserAvatar,
			&follow.CreatedAt,
		); err != nil {
			return nil, err
		}
		followersList = append(followersList, follow)
	}
	return followersList, nil
}

func GetFollowersCount(userID int) (int, error) {
	var followersCount int
	err := database.DB.QueryRow(`
		SELECT 
			COUNT(*) AS followers_count
		FROM connections c
		WHERE c.to_user_id = ?
		AND c.status = 'FOLLOWING'
	`, userID).Scan(&followersCount)

	return followersCount, err
}

func GetFollowRequests(userID int) ([]models.FollowRequests, error) {
	query := `
        SELECT 
            c.id,
            c.from_user_id,
            u_from.username AS from_username,
            c.to_user_id,
            u_to.username AS to_username,
            c.created_at,
            c.status as status
        FROM connections c
        JOIN users u_from ON c.from_user_id = u_from.id
        JOIN users u_to ON c.to_user_id = u_to.id
        WHERE c.to_user_id = ?
        ORDER BY c.created_at DESC
    `
	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var requests []models.FollowRequests
	for rows.Next() {
		var req models.FollowRequests
		if err := rows.Scan(
			&req.ID,
			&req.FromUserID,
			&req.FromUsername,
			&req.ToUserID,
			&req.ToUsername,
			&req.CreatedAt,
			&req.Status,
		); err != nil {
			return nil, err
		}
		requests = append(requests, req)
	}
	return requests, nil
}

func InsertFollowRequest(from_user_id, to_user_id int) (int, string, error) {
	userType, err := AUTH.GetUserType(to_user_id)
	if err != nil {
		return 0, "", err
	}

	var query string
	var status string

	if userType == "PUBLIC" {
		query = `INSERT INTO connections (from_user_id, to_user_id, status) VALUES (?, ?, 'FOLLOWING')`
		status = "FOLLOWING"
	} else {
		query = `INSERT INTO connections (from_user_id, to_user_id) VALUES (?, ?)`
		status = "PENDING"
	}

	result, err := database.DB.Exec(query, from_user_id, to_user_id)
	if err != nil {
		return 0, "", err
	}

	followRequest, err := result.LastInsertId()
	if err != nil {
		return 0, "", err
	}

	return int(followRequest), status, nil
}

func DeleteFollowRequest(from_user_id, to_user_id int) (int, error) {
	query := `DELETE FROM connections WHERE from_user_id = ? AND to_user_id = ?`
	result, err := database.DB.Exec(query, from_user_id, to_user_id)
	if err != nil {
		return 0, err
	}
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return 0, err
	}
	return int(rowsAffected), nil
}

func RejectFollowRequest(userID, requestID int) error {
	query := `UPDATE connections SET status = 'REJECTED' WHERE id = ? AND to_user_id = ?`
	result, err := database.DB.Exec(query, requestID, userID)
	if err != nil {
		return err
	}
	_, err = result.RowsAffected()
	if err != nil {
		return err
	}
	return nil
}

func AcceptFollowRequest(userID, fromUserID int) error {
	query := `UPDATE connections SET status = 'FOLLOWING' WHERE to_user_id = ? AND from_user_id = ?`
	result, err := database.DB.Exec(query, userID, fromUserID)
	if err != nil {
		return err
	}
	_, err = result.RowsAffected()
	if err != nil {
		return err
	}
	return nil
}
