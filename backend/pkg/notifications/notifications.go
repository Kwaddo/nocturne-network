package notifications

import (
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/NOTIFS"
	"socialnetwork/internal/utils"
	"strconv"
)

func GetNotifications(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	notifications, err := NOTIFS.GetUserNotifications(userID, 50, 0)
	if err != nil {
		utils.WriteJSONError(w, "Failed to retrieve notifications", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]interface{}{
		"success":       true,
		"notifications": notifications,
	})
}

func DeleteNotification(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	notificationIDStr := r.URL.Query().Get("notification_id")
	if notificationIDStr == "" {
		utils.WriteJSONError(w, "missing notification_id", http.StatusBadRequest)
		return
	}

	notificationID, err := strconv.Atoi(notificationIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid notification_id", http.StatusBadRequest)
		return
	}

	if !NOTIFS.VerifyNotificationOwnership(userID, notificationID) {
		utils.WriteJSONError(w, "Notification not found or unauthorized", http.StatusNotFound)
		return
	}

	err = NOTIFS.DeleteNotification(notificationID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to delete notification", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "Notification deleted successfully",
	})
}

func DeleteAllNotifications(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	err = NOTIFS.DeleteAllNotifications(userID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to delete all notifications", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "All notifications deleted successfully",
	})
}

func MarkNotificationAsSeen(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	notificationIDStr := r.URL.Query().Get("notification_id")
	if notificationIDStr == "" {
		utils.WriteJSONError(w, "missing notification_id", http.StatusBadRequest)
		return
	}

	notificationID, err := strconv.Atoi(notificationIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid notification_id", http.StatusBadRequest)
		return
	}

	if !NOTIFS.VerifyNotificationOwnership(userID, notificationID) {
		utils.WriteJSONError(w, "Notification not found or unauthorized", http.StatusNotFound)
		return
	}

	err = NOTIFS.MarkNotificationAsSeen(notificationID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to mark notification as seen", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "Notification marked as seen",
	})
}

func MarkAllNotificationsAsSeen(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	err = NOTIFS.MarkAllNotificationAsSeen(userID)
	if err != nil {
		utils.WriteJSONError(w, "Failed to mark all notifications as seen", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]interface{}{
		"success": true,
		"message": "All notifications marked as seen",
	})
}
