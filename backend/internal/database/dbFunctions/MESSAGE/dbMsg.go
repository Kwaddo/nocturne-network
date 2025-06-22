package MESSAGE

import (
	"socialnetwork/internal/database"
	"time"
)

func InsertMessage(fromUserID, toUserID int, content string) error {
	_, err := database.DB.Exec(
		`INSERT INTO messages (from_user_id, to_user_id, content, timestamp) 
		 VALUES (?, ?, ?, ?)`,
		fromUserID, toUserID, content, time.Now(),
	)
	if err != nil {
		return err
	}
	return nil
}
