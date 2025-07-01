package group

import (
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

	// Create group in the database
	groupID, err := GROUP.CreateGroup(group)
	if err != nil {
		utils.WriteJSONError(w, "Failed to create group: "+err.Error(), http.StatusInternalServerError)
		return
	}
	group.ID = groupID

	// If avatar was uploaded, move it to final destination
	if media.TempFile != nil {
		if err := os.Rename(media.TempFile.Name(), media.SavePath); err != nil {
			utils.WriteJSONError(w, "Failed to save avatar", http.StatusInternalServerError)
			return
		}
		group.Avatar = media.MediaPath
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
		utils.WriteJSONError(w, "Error getting user's groups", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"groups":  groups,
	})
}

func AddMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.FormValue("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "invalid groupID", http.StatusBadRequest)
		return
	}

	leaderID, err := GROUP.GetGroupLeader(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
		return
	}

	if leaderID != userID {
		utils.WriteJSONError(w, "You are not the group leader, get out!!!", http.StatusBadRequest)
		return
	}

	memberUsername := strings.TrimSpace(r.FormValue("member_username"))
	if memberUsername == "" {
		utils.WriteJSONError(w, "invalid username", http.StatusBadRequest)
		return
	}

	memberID, err := AUTH.GetIDByUsername(memberUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusBadRequest)
		return
	}

	err = GROUP.AddMemberToGroup(groupID, memberID, "")
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Member added to group successfully",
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

	groupIDStr := r.FormValue("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "invalid groupID", http.StatusBadRequest)
		return
	}

	leaderID, err := GROUP.GetGroupLeader(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
		return
	}

	if leaderID != userID {
		utils.WriteJSONError(w, "You are not the group leader, get out!!!", http.StatusBadRequest)
		return
	}

	memberUsername := strings.TrimSpace(r.FormValue("member_username"))
	if memberUsername == "" {
		utils.WriteJSONError(w, "invalid username", http.StatusBadRequest)
		return
	}

	memberID, err := AUTH.GetIDByUsername(memberUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusBadRequest)
		return
	}

	err = GROUP.RemoveMemberFromGroup(groupID, memberID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Member removed from group successfully",
	})
}

func GetGroupInfoHandler(w http.ResponseWriter, r *http.Request) {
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
		utils.WriteJSONError(w, "Invalid Group ID", http.StatusBadRequest)
		return
	}

	groupInfo, err := GROUP.GetGroupInfo(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Cannot get group info", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":    true,
		"group_info": groupInfo,
	})
}
