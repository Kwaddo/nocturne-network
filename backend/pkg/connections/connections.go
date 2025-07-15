package connections

import (
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	Connections "socialnetwork/internal/database/dbFunctions/CONNECTIONS"
	"socialnetwork/internal/utils"
	"strconv"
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

	followingList, err := Connections.GetFollowingList(userID)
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

	followersList, err := Connections.GetFollowers(userID)
	if err != nil {
		utils.WriteJSONError(w, "Error fetching followers list", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":        true,
		"followers_list": followersList,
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

	followingID, status, err := Connections.InsertFollowRequest(userID, toUserID)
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

	following, err := Connections.DeleteFollowRequest(userID, toUserID)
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

	followRequests, err := Connections.GetFollowRequests(userID)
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

	err = Connections.AcceptFollowRequest(userID, requestID)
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

	err = Connections.RejectFollowRequest(userID, requestID)
	if err != nil {
		utils.WriteJSONError(w, "Error accepting follow request", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
	})
}
