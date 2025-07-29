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

func UpdateCloseFriendHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized user", http.StatusUnauthorized)
		return
	}

	targetUserIDStr := r.URL.Query().Get("userId")
	if targetUserIDStr == "" {
		utils.WriteJSONError(w, "userId is required", http.StatusBadRequest)
		return
	}

	targetUserID, err := strconv.Atoi(targetUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	err = CONNECTIONS.ToggleCloseFriend(userID, targetUserID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to toggle close friend", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
	})
}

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
	_, err = PROFILE.IsFollowing(userID, profileUserID)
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
	_, err = PROFILE.IsFollowing(userID, profileUserID)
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
		"success":       true,
		"follower_list": followersList,
	})

}

func AddFollowRequestHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	toUsername := r.URL.Query().Get("username")
	if toUsername == "" {
		utils.WriteJSONError(w, "Receiver is required", http.StatusBadRequest)
		return
	}

	if username == toUsername {
		utils.WriteJSONError(w, "Cannot follow yourself", http.StatusBadRequest)
		return
	}

	toUserID, err := AUTH.GetIDByUsername(toUsername)
	if err != nil {
		utils.WriteJSONError(w, "Invalid username", http.StatusBadRequest)
		return
	}

	followingID, status, err := CONNECTIONS.InsertFollowRequest(userID, toUserID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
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

	otherUserIDStr := r.URL.Query().Get("userId")
	if otherUserIDStr == "" {
		utils.WriteJSONError(w, "userId is required", http.StatusBadRequest)
		return
	}

	otherUserID, err := strconv.Atoi(otherUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	following, err := CONNECTIONS.DeleteFollowRequest(userID, otherUserID)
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

	otherUserIDStr := r.URL.Query().Get("userId")
	if otherUserIDStr == "" {
		utils.WriteJSONError(w, "userId is required", http.StatusBadRequest)
		return
	}

	otherUserID, err := strconv.Atoi(otherUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	err = CONNECTIONS.AcceptFollowRequest(userID, otherUserID)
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

	otherUserIDStr := r.URL.Query().Get("userId")
	if otherUserIDStr == "" {
		utils.WriteJSONError(w, "userId is required", http.StatusBadRequest)
		return
	}

	otherUserID, err := strconv.Atoi(otherUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	err = CONNECTIONS.RejectFollowRequest(userID, otherUserID)
	if err != nil {
		utils.WriteJSONError(w, "Error rejecting follow request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
	})
}

func RemoveFollowerUserHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	otherUserIDStr := r.URL.Query().Get("userId")
	if strings.TrimSpace(otherUserIDStr) == "" {
		utils.WriteJSONError(w, "userId is required", http.StatusBadRequest)
		return
	}

	otherUserID, err := strconv.Atoi(otherUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	err = CONNECTIONS.RemoveFollower(userID, otherUserID)
	if err != nil {
		utils.WriteJSONError(w, "Error removing follower: "+err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Follower removed successfully",
	})
}

func UnfollowUserHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	otherUserIDStr := r.URL.Query().Get("userId")
	if strings.TrimSpace(otherUserIDStr) == "" {
		fmt.Println("test4")
		utils.WriteJSONError(w, "userId is required", http.StatusBadRequest)
		return
	}

	otherUserID, err := strconv.Atoi(otherUserIDStr)
	if err != nil {
		fmt.Println("test3")
		utils.WriteJSONError(w, "Invalid userId", http.StatusBadRequest)
		return
	}

	fmt.Println(userID, otherUserID)

	err = CONNECTIONS.Unfollow(userID, otherUserID)
	if err != nil {
		fmt.Println("test2")
		utils.WriteJSONError(w, "Error unfollowing user", http.StatusInternalServerError)
		return
	}

	fmt.Println("test1")

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "User Unfollowed successfully",
	})
}
