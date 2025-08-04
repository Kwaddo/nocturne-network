package profile

import (
	"fmt"
	"net/http"
	"os"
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
		userPosts, err := PROFILE.GetUserPosts(currentUserID, currentUserID)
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

		utils.RespondWithJSON(w, 200, map[string]any{
			"success":         true,
			"posts":           userPosts,
			"reacted_posts":   reactedPosts,
			"following_count": followingCount,
			"followers_count": followersCount,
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

		status, err := PROFILE.IsFollowing(currentUserID, userID)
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

		if userInfo.Type == "PRIVATE" && status != "FOLLOWING" {
			utils.RespondWithJSON(w, 200, map[string]any{
				"success":         true,
				"is_following":    status,
				"user_info":       userInfo,
				"following_count": followingCount,
				"followers_count": followersCount,
				"message":         username + " account is private",
			})
			return
		}

		userPosts, err := PROFILE.GetUserPosts(currentUserID, userID)
		if err != nil {
			utils.WriteJSONError(w, "Error getting user's posts: "+err.Error(), 500)
			return
		}

		utils.RespondWithJSON(w, 200, map[string]any{
			"success":         true,
			"posts":           userPosts,
			"is_following":    status,
			"user_info":       userInfo,
			"following_count": followingCount,
			"followers_count": followersCount,
		})
	}

}

func EditUserProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Invalid Method", 400)
		return
	}

	userID, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", 403)
		return
	}

	err = r.ParseMultipartForm(10 << 20)
	if err != nil {
		utils.WriteJSONError(w, "Invalid multipart form data", 400)
		return
	}

	req := struct {
		CurrentPassword string
		NewPassword     string
		Nickname        string
		Email           string
		AboutMe         string
		Type            string
	}{
		CurrentPassword: r.FormValue("current_password"),
		NewPassword:     r.FormValue("new_password"),
		Nickname:        r.FormValue("nickname"),
		Email:           r.FormValue("email"),
		AboutMe:         r.FormValue("about_me"),
		Type:            r.FormValue("type"),
	}

	fmt.Println(req)

	if strings.TrimSpace(req.CurrentPassword) != "" || strings.TrimSpace(req.NewPassword) != "" {
		if strings.TrimSpace(req.CurrentPassword) == "" || strings.TrimSpace(req.NewPassword) == "" {
			utils.WriteJSONError(w, "Both current password and new password are required when changing password", 400)
			return
		}
		if len(req.NewPassword) < 8 || len(req.CurrentPassword) < 8 {
			utils.WriteJSONError(w, "Passwords must be at least 8 characters", 400)
			return
		}
	}
	if len(req.CurrentPassword) > 64 || len(req.NewPassword) > 64 {
		utils.WriteJSONError(w, "Password must be less than 64 characters", http.StatusBadRequest)
		return
	}
	if req.Nickname != "" && (len(req.Nickname) < 2 || len(req.Nickname) > 20) {
		utils.WriteJSONError(w, "Nickname must be between 2 and 20 characters", 400)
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

	GetUserPasswordHash, _, err := AUTH.GetUserInfo(username)
	if err != nil {
		utils.WriteJSONError(w, "Couldn't get the password hash from the db", 500)
		return
	}

	var newPasswordHash string
	if strings.TrimSpace(req.CurrentPassword) != "" && strings.TrimSpace(req.NewPassword) != "" {
		if err := bcrypt.CompareHashAndPassword([]byte(GetUserPasswordHash), []byte(req.CurrentPassword)); err != nil {
			utils.WriteJSONError(w, "Current password is incorrect", 403)
			return
		}

		hash, err := bcrypt.GenerateFromPassword([]byte(req.NewPassword), bcrypt.DefaultCost)
		if err != nil {
			utils.WriteJSONError(w, "Failed to hash new password", 500)
			return
		}
		newPasswordHash = string(hash)
	}

	media, err := utils.HandleMedia(r, "avatarMedia", "avatar")
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}

	fmt.Println(media)

	defer func() {
		if media.TempFile != nil {
			media.TempFile.Close()
			os.Remove(media.TempFile.Name())
		}
	}()

	var avatarPath string
	if media.TempFile != nil {
		media.TempFile.Close()
		if err := utils.SafeMove(media.TempFile.Name(), media.SavePath); err != nil {
			utils.WriteJSONError(w, "Failed to save avatar", http.StatusInternalServerError)
			return
		}
		avatarPath = media.MediaPath
	}

	err = PROFILE.UpdateUserProfile(userID, newPasswordHash, req.Nickname, req.Email, req.AboutMe, avatarPath, req.Type)
	if err != nil {
		if avatarPath != "" {
			_ = os.Remove("." + avatarPath)
		}
		utils.WriteJSONError(w, "Failed to update profile: "+err.Error(), 500)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{"success": true, "message": "Profile updated successfully"})
}

func SearchUsers(w http.ResponseWriter, r *http.Request) {
	if r.Method != "GET" {
		utils.WriteJSONError(w, "Invalid Method", 400)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", 403)
		return
	}

	query := r.URL.Query().Get("q")
	if strings.TrimSpace(query) == "" {
		utils.WriteJSONError(w, "Missing search query", 400)
		return
	}

	users, err := PROFILE.SearchUsersByQuery(query, userID)
	if err != nil {
		utils.WriteJSONError(w, "Error searching users: "+err.Error(), 500)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"users":   users,
	})
}
