package websocket

import (
	"encoding/json"
	"fmt"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/MESSAGE"
	"socialnetwork/internal/database/dbFunctions/USER"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"sort"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

var (
	upgrader = websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool { return true },
	}
	users      = make(map[int]*websocket.Conn)
	usersMutex = sync.RWMutex{}
)

func HandleWebSocket(w http.ResponseWriter, r *http.Request) {

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		fmt.Println("WebSocket upgrade error:", err)
		return
	}
	defer conn.Close()

	usersMutex.Lock()
	users[userID] = conn
	usersMutex.Unlock()

	defer func() {
		usersMutex.Lock()
		delete(users, userID)
		usersMutex.Unlock()
		BroadCastUserStatus(userID)
	}()

	BroadCastUserStatus(userID)

	for {
		var msg models.WSMessage
		err := conn.ReadJSON(&msg)
		if err != nil {
			break
		}

		msg.From = userID
		msg.Timestamp = time.Now()

		switch msg.Type {
		case "chat":
			// Prevent sending messages to self
			if msg.From == msg.To {
				continue
			}

			err = MESSAGE.InsertMessage(msg.From, msg.To, msg.Text)
			if err != nil {
				fmt.Printf("Error storing message: %v\n", err)
				continue
			}

			usersMutex.RLock()
			if recipientConn, ok := users[msg.To]; ok {
				err = recipientConn.WriteJSON(msg)
				if err != nil {
					fmt.Printf("Error sending to recipient: %v\n", err)
				}
			}
			usersMutex.RUnlock()

			err = conn.WriteJSON(msg)
			if err != nil {
				fmt.Printf("Error sending confirmation to sender: %v\n", err)
			}

			BroadCastUserStatus(msg.From)
			BroadCastUserStatus(msg.To)
		case "typing":
			// Prevent sending typing notifications to self
			if msg.From == msg.To {
				continue
			}

			usersMutex.RLock()

			if recipientConn, ok := users[msg.To]; ok {
				recipientConn.WriteJSON(msg)
			}

			usersMutex.RUnlock()
		}
	}
}

func BroadCastUserStatus(userID int) {
	usersMutex.RLock()
	defer usersMutex.RUnlock()
	allUsers, err := USER.FetchAllUsersWithLastMessage(userID)
	if err != nil {
		fmt.Println("Error fetching user list:", err)
		return
	}

	userList := make([]models.UserListEntry, 0)
	for _, u := range allUsers {
		isOnline := users[u.UserID] != nil
		entry := models.UserListEntry{
			UserID:          u.UserID,
			Username:        u.Username,
			Online:          isOnline,
			LastMessageTime: u.LastMessageTime,
		}
		userList = append(userList, entry)
	}

	// Sorting users with messages by lastMessageTime desc, then users without messages alphabetically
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

	for _, conn := range users {
		message := map[string]any{
			"type":  "user_list_update",
			"users": userList,
		}
		messageBytes, err := json.Marshal(message)
		if err != nil {
			continue
		}
		conn.WriteMessage(websocket.TextMessage, messageBytes)
	}
}
