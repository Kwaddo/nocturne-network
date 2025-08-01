package GROUP

import (
	"database/sql"
	"fmt"
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
	"time"
)

func CreateGroupEvent(userID, groupID int, title, description string, eventTime time.Time) error {
	_, err := database.DB.Exec(
		`INSERT INTO group_events (user_id, group_id, title, description, time) VALUES (?, ?, ?, ?, ?)`,
		userID, groupID, title, description, eventTime,
	)
	return err
}

func GetGroupEvents(userID, groupID int) ([]models.GroupEvent, error) {
	rows, err := database.DB.Query(`
        SELECT 
            e.id, 
            e.user_id, 
            e.group_id, 
            e.title, 
            e.description, 
            e.time, 
            e.created_at,
            COALESCE(SUM(CASE WHEN r.reaction = 'YES' THEN 1 ELSE 0 END), 0) AS yes_count,
            COALESCE(SUM(CASE WHEN r.reaction = 'NO' THEN 1 ELSE 0 END), 0) AS no_count,
            COALESCE(SUM(CASE WHEN r.reaction = 'IDK' THEN 1 ELSE 0 END), 0) AS fu_count,
			(SELECT reaction FROM group_events_reactions WHERE event_id = e.id AND user_id = ? AND group_id = ? LIMIT 1) AS viewer_reaction
        FROM group_events e
        LEFT JOIN group_events_reactions r ON e.id = r.event_id
        WHERE e.group_id = ? AND e.time > ?
        GROUP BY e.id
        ORDER BY e.time ASC
    `, userID, groupID, groupID, time.Now())
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var viewerReaction sql.NullString

	var events []models.GroupEvent
	for rows.Next() {
		var e models.GroupEvent
		var yesCount, noCount, fuCount int
		var viewerReaction sql.NullString

		if err := rows.Scan(
			&e.ID,
			&e.UserID,
			&e.GroupID,
			&e.Title,
			&e.Description,
			&e.Time,
			&e.CreatedAt,
			&yesCount,
			&noCount,
			&fuCount,
			&viewerReaction,
		); err != nil {
			return nil, err
		}
		e.ViewerReaction = ""
		if viewerReaction.Valid {
			e.ViewerReaction = viewerReaction.String
		}
		e.Reactions = map[string]int{
			"YES": yesCount,
			"NO":  noCount,
			"IDK": fuCount,
		}

		if viewerReaction.Valid {
			e.ViewerReaction = viewerReaction.String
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

func CleanupExpiredGroupEvents() {
	for {
		_, err := database.DB.Exec(
			`DELETE FROM group_events WHERE time <= ?`,
			time.Now(),
		)
		if err != nil {
			fmt.Printf("Expired group events cleanup error: %v\n", err)
		}
		time.Sleep(1 * time.Hour)
	}
}

func AddOrRemoveReaction(groupID, eventID, userID int, reaction string) error {
	if reaction != "YES" && reaction != "NO" && reaction != "IDK" {
		return fmt.Errorf("invalid reaction type")
	}

	var existingID int
	err := database.DB.QueryRow(
		`SELECT id FROM group_events_reactions WHERE event_id = ? AND user_id = ? AND reaction = ?`,
		eventID, userID, reaction,
	).Scan(&existingID)

	if err == nil {

		_, err = database.DB.Exec(
			`DELETE FROM group_events_reactions WHERE id = ?`,
			existingID,
		)
		return err
	}

	_, _ = database.DB.Exec(
		`DELETE FROM group_events_reactions WHERE event_id = ? AND user_id = ? AND reaction != ?`,
		eventID, userID, reaction,
	)

	_, err = database.DB.Exec(
		`INSERT INTO group_events_reactions (group_id, event_id, user_id, reaction) VALUES (?, ?, ?, ?)`,
		groupID, eventID, userID, reaction,
	)
	return err
}

func GetEventReactionsCount(eventID int) (map[string]int, error) {
	rows, err := database.DB.Query(
		`SELECT reaction, COUNT(*) FROM group_events_reactions WHERE event_id = ? GROUP BY reaction`,
		eventID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	result := map[string]int{"YES": 0, "NO": 0, "IDK": 0}
	for rows.Next() {
		var reaction string
		var count int
		if err := rows.Scan(&reaction, &count); err != nil {
			return nil, err
		}
		result[reaction] = count
	}
	return result, nil
}
