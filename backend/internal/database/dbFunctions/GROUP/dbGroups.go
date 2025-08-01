package GROUP

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"socialnetwork/internal/database"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/models"
)

func CreateGroup(group models.Group) (int, error) {
	stmt1 := `SELECT COUNT(*) FROM groups WHERE title = ? AND leader_id = ? `

	var rowsCount int

	err := database.DB.QueryRow(stmt1, group.Title, group.LeaderID).Scan(&rowsCount)
	if err != nil || rowsCount > 0 {
		return 0, fmt.Errorf("Group Already Created!")

	}

	stmt := `INSERT INTO groups (leader_id, title, description, avatar_url) VALUES (?, ?, ?, ?)`
	result, err := database.DB.Exec(stmt, group.LeaderID, group.Title, group.Description, group.Avatar)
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
	var mediaPath string

	query := `SELECT avatar_url FROM groups WHERE id = ?`
	err := database.DB.QueryRow(query, groupID).Scan(&mediaPath)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil
		}
		return err
	}

	stmt := `DELETE FROM groups WHERE id = ? AND leader_id = ?`
	_, err = database.DB.Exec(stmt, groupID, userID)
	if err != nil {
		return err
	}

	if mediaPath != "" {
		mediaPath = "./internal/database" + mediaPath
		fmt.Println(mediaPath)

		err = os.Remove(mediaPath)
		if err != nil && !os.IsNotExist(err) {
			return fmt.Errorf("failed to delete image: %v", err)
		}
	}

	return nil
}

func GetAllGroups() ([]models.Group, error) {
	stmt := `SELECT id, leader_id, title, description, avatar_url, created_at FROM groups`
	rows, err := database.DB.Query(stmt)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.ID, &group.LeaderID, &group.Title, &group.Description, &group.Avatar, &group.CreatedAt); err != nil {
			log.Println(err)
			return nil, err
		}

		leaderUsername, err := AUTH.GetUsernameByID(group.LeaderID)
		if err != nil {
			return nil, err
		}

		group.Leader = leaderUsername

		groups = append(groups, group)
	}

	return groups, nil
}

func GetAllGroupMembers(groupID int) ([]models.GroupMember, error) {
	var leaderID int
	var leaderUsername, leaderAvatar string
	err := database.DB.QueryRow(`SELECT leader_id FROM groups WHERE id = ?`, groupID).Scan(&leaderID)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	leaderUsername, err = AUTH.GetUsernameByID(leaderID)
	if err != nil {
		log.Println(err)
		return nil, err
	}

	err = database.DB.QueryRow(`SELECT avatar FROM users WHERE id = ?`, leaderID).Scan(&leaderAvatar)
	if err != nil && err != sql.ErrNoRows {
		log.Println(err)
		return nil, err
	}

	memberStmt := `
        SELECT gm.user_id, u.username, gm.joined_at, u.avatar
        FROM group_members gm
        LEFT JOIN users u ON gm.user_id = u.id
        WHERE gm.group_id = ? AND gm.role != 'PENDING'
    `
	memebersRows, err := database.DB.Query(memberStmt, groupID)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	defer memebersRows.Close()

	var members []models.GroupMember

	members = append(members, models.GroupMember{
		MemberID: leaderID,
		Username: leaderUsername,
		Avatar:   leaderAvatar,
		IsLeader: true,
	})

	for memebersRows.Next() {
		var member models.GroupMember
		if err := memebersRows.Scan(&member.MemberID, &member.Username, &member.JoinedAt, &member.Avatar); err != nil {
			log.Println(err)
			return nil, err
		}
		member.IsLeader = member.MemberID == leaderID

		if !(member.IsLeader && member.Username == leaderUsername) {
			members = append(members, member)
		}
	}

	return members, nil
}
func GetMyGroups(userID int) ([]models.Group, error) {
	stmt := `
        SELECT g.id, g.leader_id, g.title, g.description, g.avatar_url
        FROM groups g
        LEFT JOIN group_members gm ON g.id = gm.group_id
        WHERE g.leader_id = ? OR (gm.user_id = ? AND gm.role != 'PENDING')
        GROUP BY g.id
    `
	rows, err := database.DB.Query(stmt, userID, userID)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	defer rows.Close()

	var groups []models.Group
	for rows.Next() {
		var group models.Group
		if err := rows.Scan(&group.ID, &group.LeaderID, &group.Title, &group.Description, &group.Avatar); err != nil {
			log.Println(err)
			return nil, err
		}

		leaderUsername, err := AUTH.GetUsernameByID(group.LeaderID)
		if err != nil {
			return nil, err
		}

		group.Leader = leaderUsername

		groups = append(groups, group)
	}

	return groups, nil
}

func GetGroupLeader(groupID int) (int, error) {
	var leaderID int
	err := database.DB.QueryRow("SELECT leader_id FROM groups WHERE id = ?", groupID).Scan(&leaderID)
	if err != nil {
		return 0, err
	}
	return leaderID, nil
}

func AddMemberToGroup(groupID int, userID int, role string) error {
	var existingRole string
	err := database.DB.QueryRow(
		`SELECT role FROM group_members WHERE group_id = ? AND user_id = ?`,
		groupID, userID,
	).Scan(&existingRole)

	if err != nil && err != sql.ErrNoRows {
		return err
	}

	if existingRole == "PENDING" {
		_, err := database.DB.Exec(
			`UPDATE group_members SET role = 'MEMBER' WHERE group_id = ? AND user_id = ?`,
			groupID, userID,
		)
		return err
	}

	if role == "" {
		role = "MEMBER"
	}
	_, err = database.DB.Exec(
		`INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)`,
		groupID, userID, role,
	)
	return err
}

func DeclineJoinRequest(userID, groupID int) error {
	stmt := `DELETE FROM group_members WHERE group_id = ? AND user_id = ? AND role = 'PENDING'`
	res, err := database.DB.Exec(stmt, groupID, userID)
	if err != nil {
		return err
	}
	rowsCount, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rowsCount == 0 {
		return fmt.Errorf("No pending join request found for this user in this group")
	}
	return nil
}

func RemoveMemberFromGroup(groupID int, userID int) error {
	stmt := `DELETE FROM group_members WHERE group_id = ? AND user_id = ?`
	res, err := database.DB.Exec(stmt, groupID, userID)
	if err != nil {
		return err
	}
	rowsCount, err := res.RowsAffected()
	if err != nil {
		return err
	}

	if rowsCount == 0 {
		return fmt.Errorf("User not found in group!")
	}
	return err
}

func InsertGroupMedia(ID, groupID int, filePath, fileType, idType string) error {
	var query string

	switch idType {
	case "comment":
		query = "INSERT INTO group_media (group_id, comment_id, type, url) VALUES (?, ?, ?, ?)"
	case "post":
		query = "INSERT INTO group_media (group_id, post_id, type, url) VALUES (?, ?, ?, ?)"
	case "message":
		query = "INSERT INTO group_media (group_id, message_id, type, url) VALUES (?, ?, ?, ?)"
	}

	stmt, err := database.DB.Prepare(query)
	if err != nil {
		return err
	}
	_, err = stmt.Exec(groupID, ID, fileType, filePath)
	return err
}

func IsUserInGroup(userID, groupID int) (bool, error) {
	var count int
	query := `
        SELECT COUNT(*) 
        FROM groups g
        LEFT JOIN group_members gm ON g.id = gm.group_id
        WHERE g.id = ? AND (g.leader_id = ? OR (gm.user_id = ? AND gm.role != 'PENDING'))
    `
	err := database.DB.QueryRow(query, groupID, userID, userID).Scan(&count)
	if err != nil {
		log.Print(err)
		return false, err
	}
	return count > 0, nil
}

func HasPendingJoinRequest(userID, groupID int) (bool, error) {
	var count int
	err := database.DB.QueryRow(
		`SELECT COUNT(*) FROM group_members WHERE user_id = ? AND group_id = ? AND role = 'PENDING'`,
		userID, groupID,
	).Scan(&count)
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

func SendJoinRequest(userID, groupID int) error {
	var count int
	err := database.DB.QueryRow(
		`SELECT COUNT(*) FROM group_members WHERE group_id = ? AND user_id = ? AND role != 'PENDING'`,
		groupID, userID,
	).Scan(&count)
	if err != nil {
		return err
	}
	if count > 0 {
		return fmt.Errorf("User is already a member of this group")
	}

	err = database.DB.QueryRow(
		`SELECT COUNT(*) FROM group_members WHERE group_id = ? AND user_id = ? AND role = 'PENDING'`,
		groupID, userID,
	).Scan(&count)
	if err != nil {
		return err
	}
	if count > 0 {
		return fmt.Errorf("User already has a pending join request for this group")
	}

	stmt := `INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, 'PENDING')`
	_, err = database.DB.Exec(stmt, groupID, userID)
	return err
}

func SendInvite(userID, groupID int) error {
	var count int
	err := database.DB.QueryRow(
		`SELECT COUNT(*) FROM group_members WHERE group_id = ? AND user_id = ? AND role != 'PENDING'`,
		groupID, userID,
	).Scan(&count)
	if err != nil {
		return err
	}
	if count > 0 {
		return fmt.Errorf("User is already a member of this group")
	}

	err = database.DB.QueryRow(
		`SELECT COUNT(*) FROM group_members WHERE group_id = ? AND user_id = ? AND role = 'PENDING'`,
		groupID, userID,
	).Scan(&count)
	if err != nil {
		return err
	}
	if count > 0 {
		return fmt.Errorf("User already has a pending invite for this group")
	}

	stmt := `INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, 'PENDING')`
	_, err = database.DB.Exec(stmt, groupID, userID)
	return err
}

func GetGroupByID(groupID int) (*models.Group, error) {
	stmt := `SELECT id, leader_id, title, description, avatar_url, created_at FROM groups WHERE id = ?`
	row := database.DB.QueryRow(stmt, groupID)

	var group models.Group
	err := row.Scan(&group.ID, &group.LeaderID, &group.Title, &group.Description, &group.Avatar, &group.CreatedAt)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}

	leaderUsername, err := AUTH.GetUsernameByID(group.LeaderID)
	if err != nil {
		return nil, err
	}
	group.Leader = leaderUsername

	return &group, nil
}

func LeaveGroup(userID, groupID int) error {
	stmt := `DELETE FROM group_members WHERE user_id = ? AND group_id = ?`
	_, err := database.DB.Exec(stmt, userID, groupID)
	if err != nil {
		return err
	}
	return nil
}
