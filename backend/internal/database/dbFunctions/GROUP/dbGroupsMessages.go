package GROUP

import (
	"fmt"
	"log"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func SaveGroupMessage(senderID int, groupID int, content string) error {
	stmt := `
        INSERT INTO group_messages (user_id, group_id, content, sent_at)
        VALUES (?, ?, ?, ?)
    `
	_, err := database.DB.Exec(stmt, senderID, groupID, content, time.Now())
	if err != nil {
		log.Println("Error saving group message:", err)
		return err
	}
	return nil
}

func GetAllGroupMessages(groupID, limit, offset int) ([]models.GroupChat, int, error) {
	var totalCount int
	countQuery := `
        SELECT COUNT(*) 
        FROM group_messages
        WHERE group_id = ?
    `
	err := database.DB.QueryRow(countQuery, groupID).Scan(&totalCount)
	if err != nil {
		log.Println("Error counting messages:", err)
		return nil, 0, err
	}

	if totalCount == 0 {
		return nil, 0, fmt.Errorf("No previuos messages")
	}

	stmt := `
	SELECT 
		m.id, 
		m.user_id, 
		u.username,
		u.avatar, 
		m.content, 
		m.sent_at
	FROM group_messages m
	JOIN users u ON m.user_id = u.id
	LEFT JOIN group_media gm ON gm.message_id = m.id
	WHERE m.group_id = ?
	ORDER BY m.sent_at DESC
	LIMIT ? OFFSET ?
	`

	rows, err := database.DB.Query(stmt, groupID, limit, offset)
	if err != nil {
		fmt.Println("Error executing query: ", err)
		return nil, 0, err
	}
	defer rows.Close()

	var messages []models.GroupChat

	for rows.Next() {
		var message models.GroupChat

		err := rows.Scan(
			&message.ID,
			&message.SenderID,
			&message.Username,
			&message.Avatar,
			&message.Content,
			&message.CreatedAt,
		)

		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil, 0, err
		}

		messages = append(messages, message)
	}

	return messages, totalCount, nil
}

// GetGroupMembers returns all user IDs in a group except the sender
func GetGroupMembers(groupID int) ([]int, error) {
	stmt := `
        SELECT user_id FROM group_members WHERE group_id = ?
        UNION
        SELECT leader_id FROM groups WHERE id = ?
    `
	rows, err := database.DB.Query(stmt, groupID, groupID)
	if err != nil {
		log.Println("Error fetching group members:", err)
		return nil, err
	}
	defer rows.Close()

	var members []int
	for rows.Next() {
		var userID int
		if err := rows.Scan(&userID); err != nil {
			log.Println("Error scanning group member:", err)
			continue
		}
		members = append(members, userID)
	}
	return members, nil
}
