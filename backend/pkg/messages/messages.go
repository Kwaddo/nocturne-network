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
	pageStr := r.URL.Query().Get("page")

	userID, err := strconv.Atoi(userIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid userID", http.StatusBadRequest)
		return
	}

	page := 1
	if pageStr != "" {
		parsedPage, err := strconv.Atoi(pageStr)
		if err != nil || parsedPage < 1 {
			utils.WriteJSONError(w, "Invalid page parameter. Must be a positive integer", http.StatusBadRequest)
			return
		}
		page = parsedPage
	}

	limit := 10
	offset := (page - 1) * limit

	messages, totalCount, err := MESSAGE.GetMessagesByUserID(userID, currentUserID, limit, offset)
	if err != nil {
		utils.WriteJSONError(w, "Failed to retrieve messages", http.StatusInternalServerError)
		return
	}

	// Calculate pagination metadata - UPDATED to match posts format
	totalPages := (totalCount + limit - 1) / limit
	hasNext := page < totalPages

	if len(messages) == 0 {
		username, err := AUTH.GetUsernameByID(userID)
		if err != nil {
			utils.WriteJSONError(w, "Failed to retrieve username", http.StatusInternalServerError)
			return
		}

		utils.RespondWithJSON(w, 200, map[string]any{
			"success":  true,
			"messages": []interface{}{},
			"message":  "No previous messages found with " + username,
			"pagination": map[string]any{
				"current_page":   page,
				"total_pages":    0,
				"total_messages": 0,
				"has_next":       false,
			},
		})
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":  true,
		"messages": messages,
		"pagination": map[string]any{
			"current_page":   page,
			"total_pages":    totalPages,
			"total_messages": totalCount, // Changed from total_posts to total_messages
			"has_next":       hasNext,
		},
	})
}
