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
		return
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
		BroadCastUserStatus()
	}()

	BroadCastUserStatus()

	for {
		var msg models.WSMessage
		err := conn.ReadJSON(&msg)
		if err != nil {
			break
		}

		msg.From = userID

		fmt.Println("Received message:", msg)

		switch msg.Type {
		case "chat":
			// Prevent sending messages to self
			if msg.From == msg.To {
				continue
			}

			err = MESSAGE.SaveMessage(msg.From, msg.To, msg.Text)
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

			BroadCastUserStatus()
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

func BroadCastUserStatus() {
	usersMutex.RLock()
	defer usersMutex.RUnlock()

	for targetUserID, conn := range users {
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
		conn.WriteMessage(websocket.TextMessage, messageBytes)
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
			Username:        u.Username,
			Online:          isOnline,
			LastMessageTime: u.LastMessageTime,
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
