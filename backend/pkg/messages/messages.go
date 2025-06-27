package messages

import (
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/MESSAGE"
	"socialnetwork/internal/utils"
	"strconv"
)

func GetAllMessagesForUser(w http.ResponseWriter, r *http.Request) {
	currentUserID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	userIDStr := r.URL.Query().Get("user_id")

	userID, err := strconv.Atoi(userIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userID", http.StatusBadRequest)
		return
	}

	messages, err := MESSAGE.GetMessagesByUserID(userID, currentUserID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to retrieve messages", http.StatusInternalServerError)
		return
	}

	if messages == nil {
		username, err := AUTH.GetUsernameByID(userID)
		if err != nil {
			utils.WriteJSONError(w, "Failed to retrieve username", http.StatusInternalServerError)
			return
		}

		utils.RespondWithJSON(w, 200, map[string]any{
			"success":  true,
			"messages": "No previous messages found with " + username,
		})
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":  true,
		"messages": messages,
	})
}
