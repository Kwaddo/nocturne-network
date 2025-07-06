package group

import (
	"encoding/json"
	"fmt"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strings"
)

func GroupAddReactionHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var req models.GroupReactionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Validate reaction type
	validReactions := map[string]bool{
		"LIKE": true, "LOVE": true, "HAHA": true,
		"WOW": true, "SAD": true, "ANGRY": true,
	}

	if !validReactions[req.Reaction] {
		utils.WriteJSONError(w, "Invalid reaction type", http.StatusBadRequest)
		return
	}

	switch req.Type {
	case "post":
		err = GROUP.AddReactionToGroupPost(req, userID)
	case "comment":
		err = GROUP.AddReactionToGroupComment(req, userID)
	case "chat":
		if r.URL.Path == "/api/group/chat/add-reaction" {
			err = GROUP.AddReactionToGroupMessage(req, userID)
		} else {
			utils.WriteJSONError(w, "Invalid path to add reaction for chat message", http.StatusBadRequest)
			return
		}
	default:
		utils.WriteJSONError(w, "Invalid type: must be 'post' or 'comment'", http.StatusBadRequest)
		return
	}

	if err != nil {
		if err.Error() == "FOREIGN KEY constraint failed" {
			utils.WriteJSONError(w, strings.ToUpper(string(req.Type[0])) + req.Type[1:] + " Not found", http.StatusBadRequest)
			return
		}
		if strings.Contains(err.Error(), "group_post_reactions.post_id, group_post_reactions.user_id") {
			utils.WriteJSONError(w, "Group Not found", http.StatusBadRequest)
			return
		}
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": fmt.Sprintf("Reaction added successfully to %s", req.Type),
	})
}
