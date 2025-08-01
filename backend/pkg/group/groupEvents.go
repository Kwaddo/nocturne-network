package group

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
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

	req.Title = strings.TrimSpace(req.Title)
	req.Description = strings.TrimSpace(req.Description)

	if req.GroupID < 1 || req.Title == "" || req.Time.IsZero() {
		log.Println("Invalid input:", req)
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

	inGroup, err := GROUP.IsUserInGroup(userID, req.GroupID)
	if err != nil {
		utils.WriteJSONError(w, "error checking if user in group: "+err.Error(), 500)
		return
	}
	if !inGroup {
		utils.WriteJSONError(w, "user is not a member of the group", 400)
		return
	}
	if !req.Time.After(time.Now()) {
		utils.WriteJSONError(w, "event time must be in the future", 400)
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
		fmt.Println(err)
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

	
	fmt.Println(req.Reaction)

	if req.GroupID < 1 || req.EventID < 1 || (req.Reaction != "YES" && req.Reaction != "NO" && req.Reaction != "IDK") {
		utils.WriteJSONError(w, "Invalid input", http.StatusBadRequest)
		return
	}

	err = GROUP.AddOrRemoveReaction(req.GroupID, req.EventID, userID, req.Reaction)
	if err != nil {
		fmt.Println(err)
		utils.WriteJSONError(w, "Failed to react to event", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{"success": true})
}
