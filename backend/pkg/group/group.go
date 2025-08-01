package group

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
	"time"
)

func CreateGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	if err := r.ParseMultipartForm(10 << 20); err != nil {
		utils.WriteJSONError(w, "Failed to parse form", http.StatusBadRequest)
		return
	}

	title := strings.TrimSpace(r.FormValue("title"))
	description := strings.TrimSpace(r.FormValue("description"))

	if title == "" {
		utils.WriteJSONError(w, "Title cannot be empty!", 400)
		return
	}
	if len(title) > 20 {
		utils.WriteJSONError(w, "Title cannot be longer than 20 characters!", 400)
		return
	}
	if len(description) > 200 {
		utils.WriteJSONError(w, "Description cannot be longer than 200 characters!", 400)
		return
	}

	group := models.Group{
		LeaderID:    userID,
		Leader:      username,
		Title:       title,
		Description: description,
		CreatedAt:   time.Now(),
	}

	media, err := utils.HandleMedia(r, "avatarMedia", "avatar")
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	defer func() {
		if media.TempFile != nil {
			media.TempFile.Close()
			os.Remove(media.TempFile.Name())
		}
	}()

	if media.TempFile != nil {
		group.Avatar = media.MediaPath
	}

	groupID, err := GROUP.CreateGroup(group)
	if err != nil {
		utils.WriteJSONError(w, "Failed to create group: "+err.Error(), http.StatusInternalServerError)
		return
	}
	group.ID = groupID

	if media.TempFile != nil {
		media.TempFile.Close()
		if err := utils.SafeMove(media.TempFile.Name(), media.SavePath); err != nil {
			log.Println("Failed to save avatar:", err)
			utils.WriteJSONError(w, "Failed to save avatar", http.StatusInternalServerError)
			return
		}
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Group created successfully",
		"group":   group,
	})
}

func DeleteGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
		return
	}

	err = GROUP.DeleteGroup(groupID, userID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Group deleted successfully",
	})
}

func GetAllGroupsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groups, err := GROUP.GetAllGroups()
	if err != nil || groups == nil {
		utils.RespondWithJSON(w, 200, map[string]any{
			"success": true,
			"groups":  "No Groups Found!",
		})
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"groups":  groups,
	})
}

func GetMyGroupsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groups, err := GROUP.GetMyGroups(userID)
	if err != nil {
		log.Println(err)
		utils.WriteJSONError(w, "Error getting user's groups", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"groups":  groups,
	})
}

func GetGroupMembersHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "Invalid group id", http.StatusBadRequest)
		return
	}

	members, err := GROUP.GetAllGroupMembers(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to get group members: "+err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"members": members,
	})
}

func JoinGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	var req struct {
		Group_id int `json:"group_id"`
		UserID   int `json:"user_id,omitempty"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	if req.Group_id < 1 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	group, err := GROUP.GetGroupByID(req.Group_id)
	if err != nil {
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
		return
	}

	if group == nil {
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
		return
	}

	if req.UserID != 0 {
		log.Println("Joining group as user:", req.UserID)
		err = GROUP.AddMemberToGroup(req.Group_id, req.UserID, "MEMBER")
	} else {
		err = GROUP.AddMemberToGroup(req.Group_id, userID, "MEMBER")
	}
	if err != nil {
		utils.WriteJSONError(w, "Failed to join group: "+err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": "Joined group successfully",
	})
}

func RemoveMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	var req struct {
		Group_id       int    `json:"group_id"`
		MemberUsername string `json:"member_username"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	leaderID, err := GROUP.GetGroupLeader(req.Group_id)
	if err != nil {
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
		return
	}

	if leaderID != userID {
		utils.WriteJSONError(w, "You are not the group leader, get out!!!", http.StatusBadRequest)
		return
	}

	memberID, err := AUTH.GetIDByUsername(req.MemberUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusBadRequest)
		return
	}

	err = GROUP.RemoveMemberFromGroup(req.Group_id, memberID)
	if err != nil {
		if err.Error() == "User not found in group!" {
			utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Member removed from group successfully",
	})
}

func InviteMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	var req struct {
		Group_id int `json:"group_id"`
		UserId   int `json:"user_id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	if req.Group_id < 1 {
		utils.WriteJSONError(w, "Invalid group id or userID", http.StatusBadRequest)
		return
	}

	leaderID, err := GROUP.GetGroupLeader(req.Group_id)
	if err != nil || leaderID != userID {
		utils.WriteJSONError(w, "You are not the group leader", http.StatusBadRequest)
		return
	}

	err = GROUP.SendInvite(req.UserId, req.Group_id)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Member invited and added to group successfully",
	})
}

func RequestMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	var req struct {
		Group_id int `json:"group_id"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	if req.Group_id < 1 {
		utils.WriteJSONError(w, "Invalid group id", http.StatusBadRequest)
		return
	}

	hasPending, err := GROUP.HasPendingJoinRequest(userID, req.Group_id)
	if err != nil {
		utils.WriteJSONError(w, "Database error", http.StatusInternalServerError)
		return
	}
	if hasPending {
		utils.WriteJSONError(w, "Already requested to join this group", http.StatusBadRequest)
		return
	}

	err = GROUP.SendJoinRequest(userID, req.Group_id)
	if err != nil {
		utils.WriteJSONError(w, "Failed to send join request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Join request sent",
	})
}

func DeclineGroupRequestHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	var req struct {
		Group_id int `json:"group_id"`
		UserId   int `json:"user_id,omitempty"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Malformed JSON payload", http.StatusBadRequest)
		return
	}

	if req.Group_id < 1 {
		utils.WriteJSONError(w, "Invalid group id", http.StatusBadRequest)
		return
	}

	if req.UserId == 0 {
		err = GROUP.DeclineJoinRequest(userID, req.Group_id)
	} else {
		err = GROUP.DeclineJoinRequest(req.UserId, req.Group_id)
	}
	if err != nil {
		utils.WriteJSONError(w, "Failed to decline join request: "+err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Join request declined",
	})
}

func LeaveGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "Invalid group id", http.StatusBadRequest)
		return
	}

	err = GROUP.LeaveGroup(userID, groupID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to leave group: "+err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Left group successfully",
	})
}
