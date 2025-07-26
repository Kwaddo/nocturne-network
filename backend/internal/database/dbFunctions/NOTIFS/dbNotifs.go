package NOTIFS

import (
	"database/sql"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

func GetUserNotifications(userID int, limit, offset int) ([]models.Notification, error) {
	query := `
        SELECT n.id, n.user_id, n.from_user_id, n.type, n.post_id, n.comment_id, 
               n.message_id, n.group_id, n.seen, n.created_at, u.username, u.avatar, n.accepted
        FROM notifications n
        LEFT JOIN users u ON n.from_user_id = u.id
        WHERE n.user_id = ?
        ORDER BY n.created_at DESC
        LIMIT ? OFFSET ?
    `

	rows, err := database.DB.Query(query, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var notifications []models.Notification
	for rows.Next() {
		var notif models.Notification
		var fromUsername, avatar *string
		var accepted sql.NullBool

		err := rows.Scan(
			&notif.ID, &notif.UserID, &notif.FromUserID, &notif.Type,
			&notif.PostID, &notif.CommentID, &notif.MessageID, &notif.GroupID,
			&notif.Seen, &notif.CreatedAt, &fromUsername, &avatar, &accepted,
		)
		if err != nil {
			return nil, err
		}

		if fromUsername != nil {
			notif.FromUsername = *fromUsername
		}
		if avatar != nil {
			notif.FromUserAvatar = *avatar
		}

		if accepted.Valid {
			v := accepted.Bool
			notif.Accepted = &v
		} else {
			notif.Accepted = nil
		}

		notifications = append(notifications, notif)
	}

	return notifications, nil
}

func MarkAllNotificationAsSeen(userID int) error {
	query := `UPDATE notifications SET seen = TRUE WHERE user_id = ? AND seen = FALSE`
	_, err := database.DB.Exec(query, userID)
	return err
}

func GetUnreadNotificationCount(userID int) (int, error) {
	query := `SELECT COUNT(*) FROM notifications WHERE user_id = ? AND seen = FALSE`
	var count int
	err := database.DB.QueryRow(query, userID).Scan(&count)
	return count, err
}

func VerifyNotificationOwnership(userID, notificationID int) bool {
	query := `SELECT COUNT(*) FROM notifications WHERE id = ? AND user_id = ?`
	var count int
	err := database.DB.QueryRow(query, notificationID, userID).Scan(&count)
	if err != nil {
		return false
	}
	return count > 0
}

func CreateNotification(
	userID, fromUserID int,
	notifType string,
	postID, commentID, messageID, groupID *int,
) (int, error) {
	query := `
        INSERT INTO notifications (
            user_id,
            from_user_id,
            type,
            post_id,
            comment_id,
            message_id,
            group_id,
            seen,
            created_at
        ) 
        VALUES (?, ?, ?, ?, ?, ?, ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, userID, fromUserID, notifType, postID, commentID, messageID, groupID)
	if err != nil {
		return 0, err
	}

	insertID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	switch notifType {
	case "FOLLOW_ACCEPTED":
		updateQuery := `
			UPDATE notifications
			SET accepted = 1
			WHERE 
				type = 'FOLLOW_REQUEST'
				AND user_id = ?
				AND accepted IS NULL
		`
		_, _ = database.DB.Exec(updateQuery, fromUserID)
	case "FOLLOW_REJECTED":
		updateQuery := `
			UPDATE notifications
			SET accepted = 0
			WHERE 
				type = 'FOLLOW_REQUEST'
				AND user_id = ?
				AND accepted IS NULL
		`
		_, _ = database.DB.Exec(updateQuery, fromUserID)
	case "GROUP_REQUEST_ACCEPTED", "GROUP_INVITE_ACCEPTED":
		updateQuery := `
            UPDATE notifications
            SET accepted = 1
            WHERE 
                type IN ('GROUP_JOIN_REQUEST', 'GROUP_JOIN_INVITE')
                AND user_id = ?
                AND group_id = ?
                AND accepted IS NULL
        `
		_, _ = database.DB.Exec(updateQuery, fromUserID, groupID)
	case "GROUP_INVITE_REJECTED", "GROUP_REQUEST_REJECTED":
		updateQuery := `
            UPDATE notifications
            SET accepted = 0
            WHERE 
                type IN ('GROUP_JOIN_REQUEST', 'GROUP_JOIN_INVITE')
                AND user_id = ?
                AND group_id = ?
                AND accepted IS NULL
        `
		_, _ = database.DB.Exec(updateQuery, fromUserID, groupID)
	}

	return int(insertID), nil
}

func CreateNotificationsForUsers(
	userIDs []int,
	fromUserID int,
	notifType string,
	postID, commentID, messageID, groupID *int,
) (map[int]int, error) {
	notificationIDs := make(map[int]int)
	for _, userID := range userIDs {
		id, err := CreateNotification(userID, fromUserID, notifType, postID, commentID, messageID, groupID)
		if err != nil {
			return nil, err
		}
		notificationIDs[userID] = id
	}
	return notificationIDs, nil
}
