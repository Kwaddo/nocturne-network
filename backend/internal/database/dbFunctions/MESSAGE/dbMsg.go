package MESSAGE

import (
	"database/sql"
	"log"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func SaveMessage(fromUserID, toUserID int, content string) (int, error) {
	result, err := database.DB.Exec(
		`INSERT INTO messages (from_user_id, to_user_id, content, sent_at) 
         VALUES (?, ?, ?, ?)`,
		fromUserID, toUserID, content, time.Now(),
	)
	if err != nil {
		return 0, err
	}

	messageID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(messageID), nil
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

func AddReactionToMessage(messageID int, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM messages_reactions WHERE message_id = ? AND user_id = ?`, messageID, userID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE messages_reactions SET reaction = ? WHERE message_id = ? AND user_id = ?`, reaction, messageID, userID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}

	_, err = database.DB.Exec(`INSERT INTO messages_reactions (message_id, user_id, reaction) VALUES (?, ?, ?)`,
		messageID, userID, reaction)
	return err
}
