package profile

import (
	"fmt"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/CONNECTIONS"
	"socialnetwork/internal/database/dbFunctions/PROFILE"
	"socialnetwork/internal/utils"
	"strings"
)

func GetUserProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != "GET" {
		utils.WriteJSONError(w, "Invalid Method", 400)
		return
	}

	currentUserID, currentUsername, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", 403)
		return
	}

	username := r.URL.Query().Get("username")
	if strings.TrimSpace(username) == "" {
		utils.WriteJSONError(w, "Missing username", 400)
		return
	}

	if username == currentUsername {
		userPosts, err := PROFILE.GetUserPosts(currentUserID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting user's posts: "+err.Error(), 500)
			return
		}

		reactedPosts, err := PROFILE.GetUserReactedPosts(currentUserID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting user's reacted posts: "+err.Error(), 500)
			return
		}

		followingCount, err := CONNECTIONS.GetFollowingCount(currentUserID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting following count: "+err.Error(), 500)
			return
		}

		followersCount, err := CONNECTIONS.GetFollowersCount(currentUserID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting followers count: "+err.Error(), 500)
			return
		}

		accountType, err := PROFILE.GetProfileType(currentUserID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting user account type: "+err.Error(), 500)
			return
		}

		utils.RespondWithJSON(w, 200, map[string]any{
			"success":         true,
			"posts":           userPosts,
			"reacted_posts":   reactedPosts,
			"following_count": followingCount,
			"followers_count": followersCount,
			"account_type":    accountType,
		})
	} else {
		userID, err := AUTH.GetIDByUsername(username)
		if err != nil {
			utils.WriteJSONError(w, "Invalid username", 400)
			return
		}

		userInfo, err := PROFILE.GetProfileUserInfo(userID)
		if err != nil {
			utils.WriteJSONError(w, "Invalid username", 400)
			return
		}

		fmt.Println(userInfo)

		accountType, err := PROFILE.GetProfileType(userID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting user account type: "+err.Error(), 500)
			return
		}

		isFollowing, err := PROFILE.IsFollowing(currentUserID, userID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting if user is following: "+err.Error(), 500)
			return
		}

		followingCount, err := CONNECTIONS.GetFollowingCount(userID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting following count: "+err.Error(), 500)
			return
		}

		followersCount, err := CONNECTIONS.GetFollowersCount(userID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting followers count: "+err.Error(), 500)
			return
		}

		if accountType == "PRIVATE" && !isFollowing {
			utils.RespondWithJSON(w, 200, map[string]any{
				"success":         true,
				"is_following":    false,
				"user_info":       userInfo,
				"following_count": followingCount,
				"followers_count": followersCount,
				"message":         username + " account is private",
			})
			return
		}

		userPosts, err := PROFILE.GetUserPosts(userID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting user's posts: "+err.Error(), 500)
			return
		}

		utils.RespondWithJSON(w, 200, map[string]any{
			"success":         true,
			"posts":           userPosts,
			"is_following":    isFollowing,
			"user_info":       userInfo,
			"following_count": followingCount,
			"followers_count": followersCount,
			"account_type":    accountType,
		})
	}

}
