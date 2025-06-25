package MESSAGE

import (
	"database/sql"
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

		if err := rows.Scan(&msg.Text, &msg.From, &msg.To, &msg.Timestamp); err != nil {
			return nil, err
		}

		msg.Type = "chat"
		messages = append(messages, msg)
	}

	return messages, nil
}

func AddReactionToMessage(messageID int, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM messages_reaction WHERE messages_id = ? AND user_id = ?`,
		messageID, userID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE messages_reaction SET reaction = ? WHERE messages_id = ? AND user_id = ?`,
			reaction, messageID, userID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}

	_, err = database.DB.Exec(`INSERT INTO messages_reaction (messages_id, user_id, reaction) VALUES (?, ?, ?)`,
		messageID, userID, reaction)
	return err
}
