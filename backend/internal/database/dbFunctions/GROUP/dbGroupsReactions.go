package GROUP

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

func AddReactionToGroupPost(req models.GroupReactionRequest, userID int) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_post_reactions WHERE post_id = ? AND user_id = ? AND group_id = ?`,
		req.ID, userID, req.GroupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_post_reactions SET reaction = ? WHERE post_id = ? AND user_id = ? AND group_id = ?`,
			req.Reaction, req.ID, userID, req.GroupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_post_reactions (post_id, user_id, reaction, group_id) VALUES (?, ?, ?, ?)`,
		req.ID, userID, req.Reaction, req.GroupID)
	return err
}

func AddReactionToGroupComment(req models.GroupReactionRequest, userID int) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_comment_reactions WHERE comment_id = ? AND user_id = ? AND group_id = ?`,
		req.ID, userID, req.GroupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_comment_reactions SET reaction = ? WHERE comment_id = ? AND user_id = ? AND group_id = ?`,
			req.Reaction, req.ID, userID, req.GroupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_comment_reactions (comment_id, user_id, reaction, group_id) VALUES (?, ?, ?, ?)`,
		req.ID, userID, req.Reaction, req.GroupID)
	return err
}

func AddReactionToGroupMessage(req models.GroupReactionRequest, userID int) error {
	// Check if the message exists
	var exists int
	err := database.DB.QueryRow(`SELECT COUNT(*) FROM group_messages WHERE id = ? AND group_id = ?`, req.ID, req.GroupID).Scan(&exists)
	if err != nil {
		return err
	}
	if exists == 0 {
		return fmt.Errorf("message not found")
	}

	var existingReaction string
	err = database.DB.QueryRow(`SELECT reaction FROM group_message_reactions WHERE message_id = ? AND user_id = ? AND group_id = ?`,
		req.ID, userID, req.GroupID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE group_message_reactions SET reaction = ? WHERE message_id = ? AND user_id = ? AND group_id = ?`,
			req.Reaction, req.ID, userID, req.GroupID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO group_message_reactions (message_id, user_id, reaction, group_id) VALUES (?, ?, ?, ?)`,
		req.ID, userID, req.Reaction, req.GroupID)
	return err
}
