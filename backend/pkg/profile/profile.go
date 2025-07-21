package profile

import (
	"encoding/json"
	"fmt"
	"net/http"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/CONNECTIONS"
	"socialnetwork/internal/database/dbFunctions/PROFILE"
	"socialnetwork/internal/utils"
	"strings"

	"golang.org/x/crypto/bcrypt"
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

// EditUserProfile allows a user to update their profile information
func EditUserProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Invalid Method", 400)
		return
	}

	userID, GetUserPasswordHash, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", 403)
		return
	}

	var req struct {
		CurrentPassword string `json:"current_password"`
		NewPassword     string `json:"new_password"`
		Nickname        string `json:"nickname"`
		Email           string `json:"email"`
		AboutMe         string `json:"about_me"`
		Avatar          string `json:"avatar"`
		Type            string `json:"type"` // "PUBLIC" or "PRIVATE"
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid request body", 400)
		return
	}

	// Input validation
	if strings.TrimSpace(req.CurrentPassword) == "" {
		utils.WriteJSONError(w, "Current password is required", 400)
		return
	}
	if req.NewPassword != "" && len(req.NewPassword) < 6 {
		utils.WriteJSONError(w, "New password must be at least 6 characters", 400)
		return
	}
	if req.Nickname != "" && (len(req.Nickname) < 2 || len(req.Nickname) > 32) {
		utils.WriteJSONError(w, "Nickname must be between 2 and 32 characters", 400)
		return
	}
	if req.Email != "" && !utils.IsValidEmail(req.Email) {
		utils.WriteJSONError(w, "Invalid email format", 400)
		return
	}
	if len(req.AboutMe) > 500 {
		utils.WriteJSONError(w, "About me must be at most 500 characters", 400)
		return
	}
	if req.Type != "" && req.Type != "PUBLIC" && req.Type != "PRIVATE" {
		utils.WriteJSONError(w, "Type must be either PUBLIC or PRIVATE", 400)
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(GetUserPasswordHash), []byte(req.CurrentPassword)); err != nil {
		utils.WriteJSONError(w, "Current password is incorrect", 403)
		return
	}

	// If new password is provided, hash it
	var newPasswordHash string
	if req.NewPassword != "" {
		hash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			utils.WriteJSONError(w, "Failed to hash new password", 500)
			return
		}
		newPasswordHash = string(hash)
	}

	err = PROFILE.UpdateUserProfile(userID, newPasswordHash, req.Nickname, req.Email, req.AboutMe, req.Avatar, req.Type)
	if err != nil {
		utils.WriteJSONError(w, "Failed to update profile: "+err.Error(), 500)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{"success": true, "message": "Profile updated successfully"})
}
