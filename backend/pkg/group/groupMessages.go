package group

import (
	"net/http"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/utils"
	"strconv"
)

func GetAllGroupMessagesHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	messages, err := GROUP.GetAllGroupMessages(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Error getting all messages", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":  true,
		"messages": messages,
	})
}
