package connections

import (
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	Connections "socialnetwork/internal/database/dbFunctions/CONNECTIONS"
	"socialnetwork/internal/utils"
	"strconv"
)

func AddFollowHandler(w http.ResponseWriter, r *http.Request) {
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
		utils.WriteJSONError(w, "Reciver is required", http.StatusBadRequest)
		return
	}

	toUserIDStr := r.FormValue("to_user_id")
	toUserID, err := strconv.Atoi(toUserIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid to_user_id", http.StatusBadRequest)
		return
	}

	following, err := Connections.InsertFollowRequest(userID, toUserID)
	if err != nil {
		utils.WriteJSONError(w, "Error retrieving following list", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":   true,
		"following": following,
	})
}
