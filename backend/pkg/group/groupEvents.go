package group

import (
	"encoding/json"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/utils"
	"strconv"
	"time"
)

func CreateGroupEventHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var req struct {
		GroupID     int       `json:"group_id"`
		Title       string    `json:"title"`
		Description string    `json:"description"`
		Time        time.Time `json:"time"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if req.GroupID < 1 || req.Title == "" || req.Description == "" || req.Time.IsZero() {
		utils.WriteJSONError(w, "Invalid input", http.StatusBadRequest)
		return
	}

	if len(req.Title) > 100 {
		utils.WriteJSONError(w, "Title must be 100 characters or less", http.StatusBadRequest)
		return
	}

	if len(req.Description) > 500 {
		utils.WriteJSONError(w, "Description must be 500 characters or less", http.StatusBadRequest)
		return
	}

	if err := GROUP.CreateGroupEvent(userID, req.GroupID, req.Title, req.Description, req.Time); err != nil {
		utils.WriteJSONError(w, "Failed to create event", http.StatusInternalServerError)
		return
	}
	utils.RespondWithJSON(w, http.StatusOK, map[string]any{"success": true})
}

func GetGroupEventsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	groupID, _ := strconv.Atoi(r.URL.Query().Get("group_id"))
	events, err := GROUP.GetGroupEvents(userID, groupID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to get events", http.StatusInternalServerError)
		return
	}
	utils.RespondWithJSON(w, http.StatusOK, map[string]any{"events": events})
}

func DeleteGroupEventHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	eventIDStr := r.URL.Query().Get("event_id")
	eventID, err := strconv.Atoi(eventIDStr)
	if err != nil || eventID < 1 {
		utils.WriteJSONError(w, "Invalid event id", http.StatusBadRequest)
		return
	}

	err = GROUP.DeleteGroupEvent(eventID, userID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to delete event", http.StatusInternalServerError)
		return
	}
	utils.RespondWithJSON(w, http.StatusOK, map[string]any{"success": true})
}

func ReactToGroupEventHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var req struct {
		GroupID  int    `json:"group_id"`
		EventID  int    `json:"event_id"`
		Reaction string `json:"reaction"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if req.GroupID < 1 || req.EventID < 1 || (req.Reaction != "YES" && req.Reaction != "NO" && req.Reaction != "FU") {
		utils.WriteJSONError(w, "Invalid input", http.StatusBadRequest)
		return
	}

	err = GROUP.AddOrRemoveReaction(req.GroupID, req.EventID, userID, req.Reaction)
	if err != nil {
		utils.WriteJSONError(w, "Failed to react to event", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{"success": true})
}
