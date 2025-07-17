package POST

import (
	"database/sql"
	"socialnetwork/internal/database"
)

func AddReactionToPost(postID int, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM post_reactions WHERE post_id = ? AND user_id = ?`,
		postID, userID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE post_reactions SET reaction = ? WHERE post_id = ? AND user_id = ?`,
			reaction, postID, userID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}
	_, err = database.DB.Exec(`INSERT INTO post_reactions (post_id, user_id, reaction) VALUES (?, ?, ?)`,
		postID, userID, reaction)
	return err
}

func AddReactionToComment(commentID int, userID int, reaction string) error {
	var existingReaction string
	err := database.DB.QueryRow(`SELECT reaction FROM comment_reactions WHERE comment_id = ? AND user_id = ?`,
		commentID, userID).Scan(&existingReaction)

	if err == nil {
		_, err = database.DB.Exec(`UPDATE comment_reactions SET reaction = ? WHERE comment_id = ? AND user_id = ?`,
			reaction, commentID, userID)
		return err
	} else if err != sql.ErrNoRows {
		return err
	}

	_, err = database.DB.Exec(`INSERT INTO comment_reactions (comment_id, user_id, reaction) VALUES (?, ?, ?)`,
		commentID, userID, reaction)
	return err
}

func GetUserReactionToPost(postID int, userID int) (string, error) {
	var reaction string
	err := database.DB.QueryRow(`SELECT reaction FROM post_reactions WHERE post_id = ? AND user_id = ?`, postID, userID).Scan(&reaction)
	return reaction, err
}

func DeleteReactionFromPost(postID int, userID int) error {
	_, err := database.DB.Exec(`DELETE FROM post_reactions WHERE post_id = ? AND user_id = ?`, postID, userID)
	return err
}

func GetUserReactionToComment(commentID int, userID int) (string, error) {
	var reaction string
	err := database.DB.QueryRow(`SELECT reaction FROM comment_reactions WHERE comment_id = ? AND user_id = ?`, commentID, userID).Scan(&reaction)
	return reaction, err
}

func DeleteReactionFromComment(commentID int, userID int) error {
	_, err := database.DB.Exec(`DELETE FROM comment_reactions WHERE comment_id = ? AND user_id = ?`, commentID, userID)
	return err
}
