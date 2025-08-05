package websocket

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/database/dbFunctions/MESSAGE"
	"socialnetwork/internal/database/dbFunctions/NOTIFS"
	"socialnetwork/internal/database/dbFunctions/USER"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

var (
	upgrader = websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool { return true },
	}
	users      = make(map[int][]*websocket.Conn)
	usersMutex = sync.RWMutex{}
)

func HandleWebSocket(w http.ResponseWriter, r *http.Request) {

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		fmt.Println("WebSocket upgrade error:", err)
		return
	}
	defer conn.Close()

	usersMutex.Lock()

	if conns, exists := users[userID]; exists {
		for _, oldConn := range conns {
			// Check if connection is still open before sending message
			if oldConn != nil {
				logoutMsg := map[string]interface{}{
					"type":   "force_logout",
					"reason": "Multiple sessions detected",
				}
				// Use goroutine to avoid blocking and handle errors gracefully
				go func(conn *websocket.Conn) {
					defer func() {
						if r := recover(); r != nil {
							fmt.Printf("Recovered from panic when sending force_logout: %v\n", r)
						}
					}()

					conn.SetWriteDeadline(time.Now().Add(5 * time.Second))
					err := conn.WriteJSON(logoutMsg)
					if err != nil {
						fmt.Printf("Error sending force_logout: %v\n", err)
					}

					time.Sleep(50 * time.Millisecond) // Increase delay slightly
					conn.Close()
				}(oldConn)
			}
		}
		users[userID] = nil
	}

	users[userID] = []*websocket.Conn{conn}
	usersMutex.Unlock()

	defer func() {
		usersMutex.Lock()
		conns := users[userID]
		for i, c := range conns {
			if c == conn {
				users[userID] = append(conns[:i], conns[i+1:]...)
				break
			}
		}
		if len(users[userID]) == 0 {
			delete(users, userID)
		}
		usersMutex.Unlock()
		BroadCastUserStatus()
	}()

	BroadCastUserStatus()

	const maxMessageLength = 500

	for {
		var msg models.WSMessage
		err := conn.ReadJSON(&msg)
		if err != nil {
			break
		}

		fmt.Println("Received message:", msg)

		switch msg.Type {
		case "chat":
			if msg.From == msg.To {
				continue
			}
			if len(msg.Text) > maxMessageLength || strings.TrimSpace(msg.Text) == "" {
				errMsg := map[string]interface{}{
					"type":  "error",
					"error": fmt.Sprintf("Message must be %d characters or less", maxMessageLength),
				}
				conn.WriteJSON(errMsg)
				continue
			}

			err := MESSAGE.SaveMessage(msg.From, msg.To, msg.Text)
			if err != nil {
				fmt.Printf("Error storing message: %v\n", err)
				err = conn.WriteJSON(map[string]interface{}{
					"type":  "error",
					"error": "Failed to store message",
				})
				if err != nil {
					fmt.Printf("Error sending error to sender: %v\n", err)
				}
				continue
			}

			usersMutex.RLock()
			if recipientConns, ok := users[msg.To]; ok {
				for _, recipientConn := range recipientConns {
					err = recipientConn.WriteJSON(msg)
					if err != nil {
						fmt.Printf("Error sending to recipient: %v\n", err)
					}
				}
			}
			usersMutex.RUnlock()

			BroadCastUserStatus()

		case "group_chat":
			if len(msg.Text) > maxMessageLength || strings.TrimSpace(msg.Text) == "" {
				errMsg := map[string]interface{}{
					"type":  "error",
					"error": fmt.Sprintf("Message must be %d characters or less", maxMessageLength),
				}
				conn.WriteJSON(errMsg)
				continue
			}

			err := GROUP.SaveGroupMessage(msg.From, msg.To, msg.Text)
			if err != nil {
				fmt.Printf("Error storing group message: %v\n", err)
				continue
			}

			log.Println("Group message sent:", msg)

			members, err := GROUP.GetGroupMembers(msg.To)
			if err != nil {
				fmt.Printf("Error fetching group members: %v\n", err)
				continue
			}

			for _, memberID := range members {
				usersMutex.RLock()
				if memberConns, ok := users[memberID]; ok {
					for _, memberConn := range memberConns {
						err = memberConn.WriteJSON(msg)
						log.Println(msg)
						if err != nil {
							fmt.Printf("Error sending group message to member %d: %v\n", memberID, err)
						}
					}
				}
				usersMutex.RUnlock()
			}

			BroadCastUserStatus()

		case "notification":

			var notifData struct {
				To               int    `json:"to"`
				NotificationType string `json:"notification_type"`
				MessageID        *int   `json:"message_id,omitempty"`
				PostID           *int   `json:"post_id,omitempty"`
				CommentID        *int   `json:"comment_id,omitempty"`
				GroupID          *int   `json:"group_id,omitempty"`
			}

			err := json.Unmarshal([]byte(msg.Text), &notifData)
			if err != nil {
				fmt.Printf("Error parsing notification data: %v\n", err)
				continue
			}

			if notifData.To == msg.From {
				continue
			}

			var notificationID int
			var groupNotification bool

			switch notifData.NotificationType {
			case "COMMENT":
				if notifData.PostID != nil && notifData.CommentID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "COMMENT", notifData.PostID, notifData.CommentID, nil, nil)
				}
			case "FOLLOW_REQUEST":
				notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "FOLLOW_REQUEST", nil, nil, nil, nil)
			case "FOLLOW_ACCEPTED":
				notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "FOLLOW_ACCEPTED", nil, nil, nil, nil)
			case "FOLLOW_REJECTED":
				notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "FOLLOW_REJECTED", nil, nil, nil, nil)
			case "FOLLOW":
				notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "FOLLOW", nil, nil, nil, nil)
			case "GROUP_JOIN_REQUEST":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_JOIN_REQUEST", nil, nil, nil, notifData.GroupID)
				}
			case "GROUP_JOIN_INVITE":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_JOIN_INVITE", nil, nil, nil, notifData.GroupID)
				}
			case "GROUP_INVITE_ACCEPTED":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_INVITE_ACCEPTED", nil, nil, nil, notifData.GroupID)
				}
			case "GROUP_REQUEST_ACCEPTED":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_REQUEST_ACCEPTED", nil, nil, nil, notifData.GroupID)
				}
			case "GROUP_INVITE_REJECTED":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_INVITE_REJECTED", nil, nil, nil, notifData.GroupID)
				}
			case "GROUP_REQUEST_REJECTED":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_REQUEST_REJECTED", nil, nil, nil, notifData.GroupID)
				}
			case "GROUP_LEAVE":
				if notifData.GroupID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "GROUP_LEAVE", nil, nil, nil, notifData.GroupID)
				}
			case "REACTION":
				if notifData.PostID != nil {
					notificationID, err = NOTIFS.CreateNotification(notifData.To, msg.From, "REACTION", notifData.PostID, nil, nil, nil)
				}
			case "UPDATE":

			case "GROUP_EVENT":
				if notifData.GroupID != nil {
					members, err := GROUP.GetGroupMembers(*notifData.GroupID)
					if err != nil {
						fmt.Printf("Error fetching group members for group %d: %v\n", *notifData.GroupID, err)
						break
					}
					recipientIDs := make([]int, 0, len(members))
					for _, uid := range members {
						if uid != msg.From {
							recipientIDs = append(recipientIDs, uid)
						}
					}
					notificationIDs, err := NOTIFS.CreateNotificationsForUsers(
						recipientIDs,
						msg.From,
						"GROUP_EVENT",
						nil, nil, nil,
						notifData.GroupID,
					)
					if err != nil {
						fmt.Printf("Error creating notifications for group event: %v\n", err)
					}
					for uid, nid := range notificationIDs {
						SendNotificationToUser(
							uid,
							"GROUP_EVENT",
							msg.From,
							nid,
							notifData.MessageID,
							notifData.PostID,
							notifData.CommentID,
							notifData.GroupID,
						)
					}
					groupNotification = true
				}
			default:
				fmt.Printf("Unknown notification type: %s\n", notifData.NotificationType)
				continue
			}

			if err != nil {
				fmt.Printf("Error creating %s notification: %v\n", notifData.NotificationType, err)
			} else {
				if !groupNotification {
					SendNotificationToUser(
						notifData.To,
						notifData.NotificationType,
						msg.From,
						notificationID,
						notifData.MessageID,
						notifData.PostID,
						notifData.CommentID,
						notifData.GroupID,
					)
				}
			}

		case "typing":
			if msg.From == msg.To {
				continue
			}

			usersMutex.RLock()
			if recipientConns, ok := users[msg.To]; ok {
				for _, rc := range recipientConns {
					rc.WriteJSON(msg)
				}
			}
			usersMutex.RUnlock()
		}
	}
}

func BroadCastUserStatus() {
	usersMutex.RLock()
	defer usersMutex.RUnlock()

	for targetUserID, conns := range users {
		userList, err := BuildSortedUserList(targetUserID)
		if err != nil {
			fmt.Println("Error building user list for user", targetUserID, ":", err)
			continue
		}

		message := map[string]interface{}{
			"type":  "user_list_update",
			"users": userList,
		}
		messageBytes, err := json.Marshal(message)
		if err != nil {
			continue
		}

		for _, conn := range conns {
			conn.WriteMessage(websocket.TextMessage, messageBytes)
		}
	}
}

func BuildSortedUserList(userID int) ([]models.UserListEntry, error) {
	allUsers, err := USER.FetchAllUsersWithLastMessage(userID)
	if err != nil {
		return nil, err
	}

	userList := make([]models.UserListEntry, 0, len(allUsers))
	for _, u := range allUsers {
		isOnline := users[u.UserID] != nil
		entry := models.UserListEntry{
			UserID:          u.UserID,
			Avatar:          u.Avatar,
			Username:        u.Username,
			Online:          isOnline,
			LastMessageTime: u.LastMessageTime,
			LastMessage:     u.LastMessage,
		}
		userList = append(userList, entry)
	}

	sort.SliceStable(userList, func(i, j int) bool {
		if userList[i].LastMessageTime == nil && userList[j].LastMessageTime == nil {
			return userList[i].Username < userList[j].Username
		}
		if userList[i].LastMessageTime == nil {
			return false
		}
		if userList[j].LastMessageTime == nil {
			return true
		}
		return userList[i].LastMessageTime.After(*userList[j].LastMessageTime)
	})

	return userList, nil
}

func SendNotificationToUser(userID int, notificationType string, fromUserID int, notificationID int, messageID *int, postID *int, commentID *int, groupID *int) {
	usersMutex.RLock()
	defer usersMutex.RUnlock()

	if conns, ok := users[userID]; ok {

		fromUsername := ""
		if fromUserID > 0 {
			fromUsername, _ = AUTH.GetUsernameByID(fromUserID)
		}

		notification := map[string]interface{}{
			"type":              "notification",
			"user_id":           userID,
			"id":                notificationID,
			"notification_type": notificationType,
			"from_user_id":      fromUserID,
			"from_username":     fromUsername,
			"message_id":        messageID,
			"post_id":           postID,
			"comment_id":        commentID,
			"group_id":          groupID,
			"created_at":        time.Now(),
			"seen":              false,
			"accepted":          nil,
		}

		messageBytes, err := json.Marshal(notification)
		if err != nil {
			fmt.Printf("Error marshaling notification: %v\n", err)
			return
		}

		for _, conn := range conns {
			err = conn.WriteMessage(websocket.TextMessage, messageBytes)
			if err != nil {
				fmt.Printf("Error sending notification to user %d: %v\n", userID, err)
			}
		}
	}
}
