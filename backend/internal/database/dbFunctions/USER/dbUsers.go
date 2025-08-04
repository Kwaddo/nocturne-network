package USER

import (
	"database/sql"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func FetchAllUsersWithLastMessage(currentUserID int) ([]models.UserWithLastMessage, error) {
	query := `
        SELECT u.id, u.username, u.avatar,
            (
                SELECT MAX(m.sent_at)
                FROM messages m
                WHERE
                    (m.from_user_id = u.id AND m.to_user_id = ?)
                    OR (m.from_user_id = ? AND m.to_user_id = u.id)
            ) as last_message_time,
            (
                SELECT m.content
                FROM messages m
                WHERE
                    ((m.from_user_id = u.id AND m.to_user_id = ?) OR (m.from_user_id = ? AND m.to_user_id = u.id))
                ORDER BY m.sent_at DESC
                LIMIT 1
            ) as last_message
        FROM users u
        WHERE u.id != ?
          AND EXISTS (
              SELECT 1 FROM messages m
              WHERE
                  (m.from_user_id = u.id AND m.to_user_id = ?)
                  OR (m.from_user_id = ? AND m.to_user_id = u.id)
          )
          AND (
              EXISTS (
                  SELECT 1 FROM connections c
                  WHERE c.from_user_id = ? AND c.to_user_id = u.id AND c.status = 'FOLLOWING'
              )
              OR EXISTS (
                  SELECT 1 FROM connections c
                  WHERE c.from_user_id = u.id AND c.to_user_id = ? AND c.status = 'FOLLOWING'
              )
          )
    `
	rows, err := database.DB.Query(
		query,
		currentUserID, currentUserID,
		currentUserID, currentUserID,
		currentUserID,
		currentUserID, currentUserID,
		currentUserID, currentUserID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var users []models.UserWithLastMessage
	for rows.Next() {
		var u models.UserWithLastMessage
		var lastMsgStr sql.NullString
		var lastMessage sql.NullString
		if err := rows.Scan(&u.UserID, &u.Username, &u.Avatar, &lastMsgStr, &lastMessage); err != nil {
			return nil, err
		}

		if lastMsgStr.Valid {
			var t time.Time
			var err error
			layouts := []string{
				"2006-01-02 15:04:05.999999-07:00",
				"2006-01-02 15:04:05.999999999-07:00",
				"2006-01-02 15:04:05.000000000",
				"2006-01-02 15:04:05",
				time.RFC3339,
			}
			for _, layout := range layouts {
				t, err = time.Parse(layout, lastMsgStr.String)
				if err == nil {
					u.LastMessageTime = &t
					break
				}
			}
		}
		if lastMessage.Valid && lastMessage.String != "" {
			u.LastMessage = lastMessage.String
		}
		users = append(users, u)
	}
	return users, nil
}
