package NOTIFS

import (
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

func CreateMessageNotification(fromUserID, toUserID, messageID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, message_id, seen, created_at)
        VALUES (?, ?, 'MESSAGE', ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID, messageID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func DeleteNotification(notificationID int) error {
	query := `DELETE FROM notifications WHERE id = ?`
	_, err := database.DB.Exec(query, notificationID)
	return err
}

func DeleteAllNotifications(userID int) error {
	query := `DELETE FROM notifications WHERE user_id = ?`
	_, err := database.DB.Exec(query, userID)
	return err
}

func GetUserNotifications(userID int, limit, offset int) ([]models.Notification, error) {
	query := `
        SELECT n.id, n.user_id, n.from_user_id, n.type, n.post_id, n.comment_id, 
               n.message_id, n.group_id, n.seen, n.created_at, u.username, u.avatar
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

		err := rows.Scan(
			&notif.ID, &notif.UserID, &notif.FromUserID, &notif.Type,
			&notif.PostID, &notif.CommentID, &notif.MessageID, &notif.GroupID,
			&notif.Seen, &notif.CreatedAt, &fromUsername, &avatar,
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

		notifications = append(notifications, notif)
	}

	return notifications, nil
}

func MarkNotificationAsSeen(notificationID int) error {
	query := `UPDATE notifications SET seen = TRUE WHERE id = ?`
	_, err := database.DB.Exec(query, notificationID)
	return err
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

func CreateLikeNotification(fromUserID, toUserID, postID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, post_id, seen, created_at)
        VALUES (?, ?, 'LIKE', ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID, postID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func CreateCommentNotification(fromUserID, toUserID, postID, commentID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, post_id, comment_id, seen, created_at)
        VALUES (?, ?, 'COMMENT', ?, ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID, postID, commentID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func CreateFollowRequestNotification(fromUserID, toUserID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, seen, created_at)
        VALUES (?, ?, 'FOLLOW_REQUEST', FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func CreateFollowAcceptedNotification(fromUserID, toUserID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, seen, created_at)
        VALUES (?, ?, 'FOLLOW_ACCEPTED', FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func CreateGroupJoinRequestNotification(fromUserID, toUserID, groupID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, group_id, seen, created_at)
        VALUES (?, ?, 'GROUP_JOIN_REQUEST', ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID, groupID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func CreateGroupJoinInviteNotification(fromUserID, toUserID, groupID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, group_id, seen, created_at)
        VALUES (?, ?, 'GROUP_JOIN_INVITE', ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID, groupID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}

func CreatePostReactionNotification(fromUserID, toUserID, postID int) (int, error) {
	query := `
        INSERT INTO notifications (user_id, from_user_id, type, post_id, seen, created_at)
        VALUES (?, ?, 'REACTION', ?, FALSE, CURRENT_TIMESTAMP)
    `
	result, err := database.DB.Exec(query, toUserID, fromUserID, postID)
	if err != nil {
		return 0, err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(id), nil
}
