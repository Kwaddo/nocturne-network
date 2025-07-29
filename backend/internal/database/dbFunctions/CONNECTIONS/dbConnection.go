package CONNECTIONS

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/models"
)

func ToggleCloseFriend(userID, targetUserID int) error {
	var currentStatus bool

	err := database.DB.QueryRow(`
		SELECT is_close_friend 
		FROM connections 
		WHERE from_user_id = ? AND to_user_id = ? AND status = 'FOLLOWING'
	`, targetUserID, userID).Scan(&currentStatus)

	if err != nil {
		if err == sql.ErrNoRows {
			return fmt.Errorf("No following relationship found to toggle close friend")
		}
		return err
	}

	// Flip the boolean
	newStatus := !currentStatus

	// Update the field
	_, err = database.DB.Exec(`
		UPDATE connections 
		SET is_close_friend = ? 
		WHERE from_user_id = ? AND to_user_id = ? AND status = 'FOLLOWING'
	`, newStatus, targetUserID, userID)

	return err
}

func GetFollowingList(userID int) ([]models.FollowingList, error) {
	query := `
		SELECT 
			c.id,
			c.to_user_id,
			u_to.username AS to_username,
			u_to.avatar AS to_avatar,
			c.created_at
		FROM connections c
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

func GetFollowers(userID int) ([]models.FollowersList, error) {
	query := `
		SELECT 
			c.id,
			c.From_user_id,
			u_From.username AS from_username,
			u_from.avatar AS from_avatar,
			c.created_at,
			c.is_close_friend
		FROM connections c
		JOIN users u_from ON c.from_user_id = u_from.id
		WHERE c.to_user_id = ?
		AND c.status = 'FOLLOWING'
		ORDER BY c.created_at DESC
	`
	rows, err := database.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var followersList []models.FollowersList
	for rows.Next() {
		var follow models.FollowersList
		if err := rows.Scan(
			&follow.ID,
			&follow.FromUserID,
			&follow.FromUsername,
			&follow.FromUserAvatar,
			&follow.CreatedAt,
			&follow.IsCloseFriend,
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

	var existingStatus string
	var existingID int
	err = database.DB.QueryRow(
		"SELECT id, status FROM connections WHERE from_user_id = ? AND to_user_id = ?",
		from_user_id, to_user_id,
	).Scan(&existingID, &existingStatus)

	if err == nil {
		if existingStatus == "REJECTED" {
			if userType == "PUBLIC" {
				_, err := database.DB.Exec(
					"UPDATE connections SET status = 'FOLLOWING' WHERE id = ?",
					existingID)
				if err != nil {
					return 0, "", err
				}
			} else {
				_, err := database.DB.Exec(
					"UPDATE connections SET status = 'PENDING' WHERE id = ?",
					existingID)
				if err != nil {
					return 0, "", err
				}
			}
			return existingID, "PENDING", nil
		}
		return existingID, existingStatus, fmt.Errorf("Follow request already exists with status: %s", existingStatus)
	} else if err != sql.ErrNoRows {
		return 0, "", err
	}

	var query string
	var status string

	if userType == "PUBLIC" {
		query = `INSERT INTO connections (from_user_id, to_user_id, status) VALUES (?, ?, 'FOLLOWING')`
		status = "FOLLOWING"
	} else {
		query = `INSERT INTO connections (from_user_id, to_user_id, status) VALUES (?, ?, 'PENDING')`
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

	notifQuery := `DELETE FROM notifications WHERE from_user_id = ? AND user_id = ? AND type = 'FOLLOW_REQUEST'`
	_, _ = database.DB.Exec(notifQuery, from_user_id, to_user_id)

	return int(rowsAffected), nil
}

func RejectFollowRequest(userID, fromUserID int) error {
	var reciprocalStatus string
	var reciprocalID int
	err := database.DB.QueryRow(
		"SELECT id, status FROM connections WHERE from_user_id = ? AND to_user_id = ? AND status = 'FOLLOWING'",
		userID, fromUserID,
	).Scan(&reciprocalID, &reciprocalStatus)

	if err == nil {

		_, err := database.DB.Exec(
			"UPDATE connections SET status = 'REJECTED' WHERE id = ?",
			reciprocalID,
		)
		return err
	} else if err != sql.ErrNoRows {

		return err
	}

	query := `UPDATE connections SET status = 'REJECTED' WHERE to_user_id = ? AND from_user_id = ?`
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

func RemoveFollower(userID, followerUserID int) error {
    query := `DELETE FROM connections WHERE to_user_id = ? AND from_user_id = ? AND status = 'FOLLOWING'`
    result, err := database.DB.Exec(query, userID, followerUserID)
    if err != nil {
        return err
    }
    rowsAffected, err := result.RowsAffected()
    if err != nil {
        return err
    }

    fmt.Println("Rows affected:", rowsAffected)

    return nil
}

func Unfollow(userID, otherUserID int) error {
    fmt.Println("Unfollow called with userID:", userID, "and otherUserID:", otherUserID)
    query := `DELETE FROM connections WHERE from_user_id = ? AND to_user_id = ? AND status = 'FOLLOWING'`
    result, err := database.DB.Exec(query, userID, otherUserID)
    if err != nil {
        fmt.Println(err)
        return err
    }

    rowsAffected, err := result.RowsAffected()
    if err != nil {
        return err
    }

    fmt.Println("Rows affected:", rowsAffected)
    return nil
}