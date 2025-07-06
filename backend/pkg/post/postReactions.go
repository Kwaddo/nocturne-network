package post

import (
	"encoding/json"
	"fmt"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/MESSAGE"
	"socialnetwork/internal/database/dbFunctions/POST"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strings"
)

func AddReactionHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var req models.ReactionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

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
		err = POST.AddReactionToPost(req.ID, userID, req.Reaction)
	case "comment":
		err = POST.AddReactionToComment(req.ID, userID, req.Reaction)
	case "chat":
		err = MESSAGE.AddReactionToMessage(req.ID, userID, req.Reaction)
	default:
		utils.WriteJSONError(w, "Invalid type: must be 'post' or 'comment'", http.StatusBadRequest)
		return
	}

	if err != nil {
		fmt.Println(err)
		if err.Error() == "FOREIGN KEY constraint failed" {
			utils.WriteJSONError(w, strings.ToUpper(string(req.Type[0]))+req.Type[1:]+" Not found", http.StatusBadRequest)
			return
		}
		utils.WriteJSONError(w, "Failed to add reaction", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": fmt.Sprintf("Reaction added successfully to %s", req.Type),
	})
}
