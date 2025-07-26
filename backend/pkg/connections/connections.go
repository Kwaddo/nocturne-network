package connections

import (
	"fmt"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/CONNECTIONS"
	"socialnetwork/internal/database/dbFunctions/PROFILE"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
)

func GetFollowingListHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	profileUsername := r.URL.Query().Get("username")
	if strings.TrimSpace(profileUsername) == "" {
		utils.WriteJSONError(w, "Username is required", http.StatusBadRequest)
		return
	}

	var followingList []models.FollowingList

	profileUserID, err := AUTH.GetIDByUsername(profileUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusNotFound)
		return
	}
	_, err = PROFILE.IsFollowing(w, userID, profileUserID)
	if err != nil {
		utils.WriteJSONError(w, "You are not following this user", http.StatusForbidden)
		return
	}
	if userID == profileUserID {
		followingList, err = CONNECTIONS.GetFollowingList(userID)
	} else {
		followingList, err = CONNECTIONS.GetFollowingList(profileUserID)
	}

	if err != nil {
		utils.WriteJSONError(w, "Error fetching following list", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":        true,
		"following_list": followingList,
	})

}

func GetFollowersHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	profileUsername := r.URL.Query().Get("username")
	if strings.TrimSpace(profileUsername) == "" {
		utils.WriteJSONError(w, "Username is required", http.StatusBadRequest)
		return
	}

	var followersList []models.FollowersList

	profileUserID, err := AUTH.GetIDByUsername(profileUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusNotFound)
		return
	}
	_, err = PROFILE.IsFollowing(w, userID, profileUserID)
	if err != nil {
		if err.Error() == "you are not following this user" {
			utils.WriteJSONError(w, "You are not following this user", http.StatusForbidden)
			return
		} else if strings.Contains(err.Error(), "error fetching user type") {
			utils.WriteJSONError(w, "Error fetching user type", http.StatusInternalServerError)
			return
		}
		utils.WriteJSONError(w, err.Error(), 500)
		return
	}
	if userID == profileUserID {
		followersList, err = CONNECTIONS.GetFollowers(userID)
	} else {
		followersList, err = CONNECTIONS.GetFollowers(profileUserID)
	}

	if err != nil {
		utils.WriteJSONError(w, "Error fetching followers list", http.StatusInternalServerError)
		return
	}

	fmt.Println("Followers List:", followersList)

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":        true,
		"follower_list": followersList,
	})

}

func AddFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}
	if r.FormValue("to_user_id") == "" {
		utils.WriteJSONError(w, "Receiver is required", http.StatusBadRequest)
		return
	}

	toUserIDStr := r.FormValue("to_user_id")
	toUserID, err := strconv.Atoi(toUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid to_user_id", http.StatusBadRequest)
		return
	}

	if userID == toUserID {
		utils.WriteJSONError(w, "Cannot follow yourself", http.StatusBadRequest)
		return
	}

	followingID, status, err := CONNECTIONS.InsertFollowRequest(userID, toUserID)
	if err != nil {
		utils.WriteJSONError(w, "Error adding follow request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":      true,
		"following_id": followingID,
		"status":       status,
	})
}

func DeleteFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}
	if r.FormValue("to_user_id") == "" {
		utils.WriteJSONError(w, "Receiver is required", http.StatusBadRequest)
		return
	}

	toUserIDStr := r.FormValue("to_user_id")
	toUserID, err := strconv.Atoi(toUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid to_user_id", http.StatusBadRequest)
		return
	}

	following, err := CONNECTIONS.DeleteFollowRequest(userID, toUserID)
	if err != nil {
		utils.WriteJSONError(w, "Error deleting following request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":   true,
		"following": following,
	})
}

func GetFollowRequestsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	followRequests, err := CONNECTIONS.GetFollowRequests(userID)
	if err != nil {
		utils.WriteJSONError(w, "Error fetching follow requests", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":         true,
		"follow_requests": followRequests,
	})
}

func AcceptFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}
	if r.FormValue("request_id") == "" {
		utils.WriteJSONError(w, "Request ID is required", http.StatusBadRequest)
		return
	}

	requestIDStr := r.FormValue("request_id")
	requestID, err := strconv.Atoi(requestIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid request_id", http.StatusBadRequest)
		return
	}

	err = CONNECTIONS.AcceptFollowRequest(userID, requestID)
	if err != nil {
		utils.WriteJSONError(w, "Error accepting follow request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
	})
}

func RejectFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}
	if r.FormValue("request_id") == "" {
		utils.WriteJSONError(w, "Request ID is required", http.StatusBadRequest)
		return
	}

	requestIDStr := r.FormValue("request_id")
	requestID, err := strconv.Atoi(requestIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid request_id", http.StatusBadRequest)
		return
	}

	err = CONNECTIONS.RejectFollowRequest(userID, requestID)
	if err != nil {
		utils.WriteJSONError(w, "Error accepting follow request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
	})
}
