package Connections

import "socialnetwork/internal/database"

func InsertFollowRequest(from_user_id, to_user_id int) (int, error) {
	query := `INSERT INTO connections (from_user_id, to_user_id) VALUES (?, ?)`
	result, err := database.DB.Exec(query, from_user_id, to_user_id)
	if err != nil {
		return 0, err
	}
	followRequest, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}
	return int(followRequest), nil
}
