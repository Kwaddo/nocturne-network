package MESSAGE

import (
	"fmt"
	"log"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func SaveMessage(fromUserID, toUserID int, content string) error {
	var connectionExists bool
	connectionQuery := `
        SELECT EXISTS(
            SELECT 1 FROM connections 
            WHERE (from_user_id = ? AND to_user_id = ? AND status = 'FOLLOWING')
            OR (from_user_id = ? AND to_user_id = ? AND status = 'FOLLOWING')
        )
    `

	err := database.DB.QueryRow(connectionQuery, fromUserID, toUserID, toUserID, fromUserID).Scan(&connectionExists)
	if err != nil {
		return fmt.Errorf("error checking connection status: %v", err)
	}

	if !connectionExists {
		return fmt.Errorf("cannot send message: no following relationship exists between users")
	}

	_, err = database.DB.Exec(
		`INSERT INTO messages (from_user_id, to_user_id, content, sent_at) 
         VALUES (?, ?, ?, ?)`,
		fromUserID, toUserID, content, time.Now(),
	)
	if err != nil {
		return fmt.Errorf("error saving message: %v", err)
	}

	return nil
}

func GetMessagesByUserID(receiverID, senderID int, limit, offset int) ([]models.WSMessage, int, error) {
	var totalCount int
	countQuery := `
        SELECT COUNT(*) 
        FROM messages
        WHERE (from_user_id = ? AND to_user_id = ?)
        OR (from_user_id = ? AND to_user_id = ?)
    `
	err := database.DB.QueryRow(countQuery, receiverID, senderID, senderID, receiverID).Scan(&totalCount)
	if err != nil {
		log.Println("Error counting messages:", err)
		return nil, 0, err
	}
	query := `
        SELECT content, from_user_id, to_user_id, sent_at
        FROM messages
        WHERE (from_user_id = ? AND to_user_id = ?)
        OR (from_user_id = ? AND to_user_id = ?)
        ORDER BY sent_at DESC
        LIMIT ? OFFSET ?
    `

	rows, err := database.DB.Query(query, receiverID, senderID, senderID, receiverID, limit, offset)
	if err != nil {
		log.Println("Error querying paginated messages:", err)
		return nil, 0, err
	}
	defer rows.Close()

	var messages []models.WSMessage
	for rows.Next() {
		var msg models.WSMessage

		if err := rows.Scan(&msg.Text, &msg.From, &msg.To, &msg.Timestamp); err != nil {
			return nil, 0, err
		}

		msg.Type = "chat"
		messages = append(messages, msg)
	}
	for i, j := 0, len(messages)-1; i < j; i, j = i+1, j-1 {
		messages[i], messages[j] = messages[j], messages[i]
	}

	return messages, totalCount, nil
}
