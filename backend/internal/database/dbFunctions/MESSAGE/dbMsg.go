package MESSAGE

import (
	"log"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func InsertMessage(fromUserID, toUserID int, content string) error {
	_, err := database.DB.Exec(
		`INSERT INTO messages (from_user_id, to_user_id, content, sent_at) 
		 VALUES (?, ?, ?, ?)`,
		fromUserID, toUserID, content, time.Now(),
	)
	if err != nil {
		return err
	}
	return nil
}

func GetMessagesByUserID(receiverID, senderID int) ([]models.WSMessage, error) {
	rows, err := database.DB.Query(`
		SELECT content, from_user_id, to_user_id, sent_at
		FROM MESSAGES
		WHERE ( from_user_id= ? AND to_user_id = ?)
		OR (from_user_id = ? AND to_user_id = ?)
		`, receiverID, senderID, senderID, receiverID,
	)
	if err != nil {
		log.Println("Error querying messages:", err)
		return nil, err
	}
	defer rows.Close()

	var messages []models.WSMessage
	for rows.Next() {
		var msg models.WSMessage
		var timestamp time.Time

		if err := rows.Scan(&msg.Text, &msg.From, &msg.To, &timestamp); err != nil {
			return nil, err
		}

		msg.Type = "chat"
		messages = append(messages, msg)
	}

	return messages, nil
}
