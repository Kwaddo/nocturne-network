package GROUP

import (
	"fmt"
	"log"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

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

	fmt.Println(totalCount)

	stmt := `
	SELECT 
		m.id, 
		m.user_id, 
		u.username, 
		m.content, 
		m.sent_at,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'LIKE') AS like_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'LOVE') AS love_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'HAHA') AS haha_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'WOW') AS wow_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'SAD') AS sad_count,
		(SELECT COUNT(*) FROM group_message_reactions WHERE message_id = m.id AND reaction = 'ANGRY') AS angry_count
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
		var likeCount, loveCount, hahaCount, wowCount, sadCount, angryCount int

		err := rows.Scan(
			&message.ID,
			&message.SenderID,
			&message.Username,
			&message.Content,
			&message.CreatedAt,
			&likeCount,
			&loveCount,
			&hahaCount,
			&wowCount,
			&sadCount,
			&angryCount,
		)

		if err != nil {
			fmt.Println("Error scanning row:", err)
			return nil, 0, err
		}

		message.Reactions = map[string]int{
			"LIKE":  likeCount,
			"LOVE":  loveCount,
			"HAHA":  hahaCount,
			"WOW":   wowCount,
			"SAD":   sadCount,
			"ANGRY": angryCount,
		}

		messages = append(messages, message)
	}

	return messages, totalCount, nil
}
