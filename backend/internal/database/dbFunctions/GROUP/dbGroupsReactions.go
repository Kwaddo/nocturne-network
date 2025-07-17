package GROUP

import (
	"database/sql"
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

func GetUserReactionToGroupPost(postID int, userID int, groupID int) (string, error) {
	var reaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_post_reactions WHERE post_id = ? AND user_id = ? AND group_id = ?`, postID, userID, groupID).Scan(&reaction)
	return reaction, err
}

func DeleteReactionFromGroupPost(postID int, userID int, groupID int) error {
	_, err := database.DB.Exec(`DELETE FROM group_post_reactions WHERE post_id = ? AND user_id = ? AND group_id = ?`, postID, userID, groupID)
	return err
}

func GetUserReactionToGroupComment(commentID int, userID int, groupID int) (string, error) {
	var reaction string
	err := database.DB.QueryRow(`SELECT reaction FROM group_comment_reactions WHERE comment_id = ? AND user_id = ? AND group_id = ?`, commentID, userID, groupID).Scan(&reaction)
	return reaction, err
}

func DeleteReactionFromGroupComment(commentID int, userID int, groupID int) error {
	_, err := database.DB.Exec(`DELETE FROM group_comment_reactions WHERE comment_id = ? AND user_id = ? AND group_id = ?`, commentID, userID, groupID)
	return err
}
