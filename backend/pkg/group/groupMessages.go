package group

import (
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
)

func GetAllGroupMessagesHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	if _, _, err := AUTH.GetUserFromSession(r); err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	pageStr := r.URL.Query().Get("page")

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "invalid group id", http.StatusBadRequest)
		return
	}

	var pagination models.Pagination

	pagination.CurrentPage = 1
	if pageStr != "" {
		parsedPage, err := strconv.Atoi(pageStr)
		if err != nil || parsedPage < 1 {
			utils.WriteJSONError(w, "Invalid page parameter. Must be a positive integer", http.StatusBadRequest)
			return
		}
		pagination.CurrentPage = parsedPage
	}

	limit := 10
	offset := (pagination.CurrentPage - 1) * limit

	groupMessages, totalCount, err := GROUP.GetAllGroupMessages(groupID, limit, offset)
	if err != nil {
		if err.Error() == "No previuos messages" {
			return
		}
		utils.WriteJSONError(w, "Failed to retrieve username", http.StatusInternalServerError)
		return
	}

	pagination.TotalPages = (totalCount + limit - 1) / limit
	pagination.HasNext = pagination.CurrentPage < pagination.TotalPages

	pagination.TotalCount = totalCount

	if len(groupMessages) == 0 {
		utils.RespondWithJSON(w, 200, map[string]any{
			"success":  true,
			"messages": []interface{}{},
			"message":  "No previous messages",
			"pagination": map[string]any{
				"current_page":   pagination.TotalPages,
				"total_pages":    0,
				"total_messages": 0,
				"has_next":       false,
			},
		})
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":    true,
		"messages":   groupMessages,
		"pagination": pagination,
	})
}
