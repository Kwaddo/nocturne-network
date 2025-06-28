package group

import (
	"socialnetwork/internal/database"
	"socialnetwork/internal/models"
)

func CreateGroup(group models.Group) (int, error) {
	stmt := `INSERT INTO groups (leader, type, title, description, avatar) VALUES (?, ?, ?, ?, ?, ?)`
	result, err := database.DB.Exec(stmt, group.Leader, group.Type, group.Title, group.Description, group.Avatar)
	if err != nil {
		return 0, err
	}

	groupID, err := result.LastInsertId()
	if err != nil {
		return 0, err
	}

	return int(groupID), nil

}

func DeleteGroup(groupID, userID int) error {
	stmt := `DELETE FROM groups WHERE id = ? AND leader = ?`
	_, err := database.DB.Exec(stmt, groupID, userID)
	if err != nil {
		return err
	}
	return nil
}

func GetAllGroups() ([]models.Group, error) {
	stmt := `SELECT id, leader, type, title, description, avatar FROM groups`
	rows, err := database.DB.Query(stmt)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.Leader, &group.Type, &group.Title, &group.Description, &group.Avatar); err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	return groups, nil
}

func GetMyGroups(userID int) ([]models.Group, error) {
	stmt := `
        SELECT g.id, g.leader_id, g.type, g.title, g.description, g.avatar_url
        FROM groups g
        LEFT JOIN group_members gm ON g.id = gm.group_id
        WHERE g.leader_id = ? OR gm.user_id = ?
        GROUP BY g.id
    `
	rows, err := database.DB.Query(stmt, userID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.ID, &group.Leader, &group.Type, &group.Title, &group.Description, &group.Avatar); err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	return groups, nil
}

func AddMemberToGroup(groupID int, userID int, role string) error {
	if role == "" {
		role = "MEMBER"
	}
	stmt := `INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)`
	_, err := database.DB.Exec(stmt, groupID, userID, role)
	return err
}

func RemoveMemberFromGroup(groupID int, userID int) error {
	stmt := `DELETE FROM group_members WHERE group_id = ? AND user_id = ?`
	_, err := database.DB.Exec(stmt, groupID, userID)
	return err
}

func CreatePostForGroup() {

}

func GetAllPostsForGroup() {

}

func DeleteGroupPost() {

}

func GetAllPostCommentsForGroup() {

}

func GroupAddReactionToPost() {

}

func GroupAddReactionToComment() {

}

func CreateGroupComment() {

}

func GetAllGroupMessages() {

}

