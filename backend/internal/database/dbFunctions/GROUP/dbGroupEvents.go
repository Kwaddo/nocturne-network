package GROUP

import (
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func CreateGroupEvent(userID, groupID int, title, description string, eventTime time.Time) error {
	inGroup, err := IsUserInGroup(userID, groupID)
	if err != nil {
		return err
	}
	if !inGroup {
		return fmt.Errorf("user is not a member of the group")
	}
	_, err = database.DB.Exec(
		`INSERT INTO group_events (user_id, group_id, title, description, time) VALUES (?, ?, ?, ?, ?)`,
		userID, groupID, title, description, eventTime,
	)
	return err
}

func GetGroupEvents(groupID int) ([]models.GroupEvent, error) {
	rows, err := database.DB.Query(
		`SELECT id, user_id, group_id, title, description, time, created_at FROM group_events WHERE group_id = ? AND time > ? ORDER BY time ASC`,
		groupID, time.Now(),
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var events []models.GroupEvent
	for rows.Next() {
		var e models.GroupEvent
		if err := rows.Scan(&e.ID, &e.UserID, &e.GroupID, &e.Title, &e.Description, &e.Time, &e.CreatedAt); err != nil {
			return nil, err
		}
		events = append(events, e)
	}
	return events, nil
}

func DeleteGroupEvent(eventID, userID int) error {
	var creatorID int
	err := database.DB.QueryRow(`SELECT user_id FROM group_events WHERE id = ?`, eventID).Scan(&creatorID)
	if err != nil {
		return err
	}
	if creatorID != userID {
		return fmt.Errorf("only the event creator can delete this event")
	}
	_, err = database.DB.Exec(`DELETE FROM group_events WHERE id = ?`, eventID)
	return err
}

func DeleteExpiredGroupEvents() error {
	_, err := database.DB.Exec(`DELETE FROM group_events WHERE time <= ?`, time.Now())
	return err
}
