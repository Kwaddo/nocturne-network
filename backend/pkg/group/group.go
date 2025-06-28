package group

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/database/dbFunctions/POST"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
	"time"
)

/*
	mux.HandleFunc("/api/group/create", group.CreateGroupHandler)
	mux.HandleFunc("/api/group/delete", group.DeleteGroupHandler)
	mux.HandleFunc("/api/group/get-all-groups", group.GetAllGroupsHandler)
	mux.HandleFunc("/api/group/my-groups", group.GetMyGroupsHandler)
	mux.HandleFunc("/api/group/add-members", group.AddMemberToGroupHandler)
	mux.HandleFunc("/api/group/remove-members", group.RemoveMemberToGroupHandler)
	mux.HandleFunc("/api/group/post/create", group.CreatePostForGroupHandler)
	mux.HandleFunc("/api/group/post/get-posts", group.GetAllPostsForGroupHandler)
	mux.HandleFunc("/api/group/post/get-comments", group.GetAllCommentsForGroupPostHandler)
	mux.HandleFunc("/api/group/post/delete", group.DeleteGroupPostHandler)
	mux.HandleFunc("/api/group/post/add-reaction", group.GroupAddReactionHandler)
	mux.HandleFunc("/api/group/post/comment", group.CreateGroupCommentHandler)
	mux.HandleFunc("/api/group/chat/get-all-messages", group.GetAllGroupMessagesHandler)
	mux.HandleFunc("/api/group/chat/add-reaction", group.GroupAddReactionHandler)

	type Group struct {
		Leader string `json:"leader"`
		Coleader string `json:"co_leader,omitempty"`
		Type string `json:"type"`
		Title string `json:"title"`
		Description string `json:"description,omitempty"`
		Avatar string `json:"avatar,omitempty"`
		CreatedAt time.Time `json:"created_at"`
		Members []string `json:"members"`
		Posts []Post `json:"posts,omitempty"`
		Messages []WSMessage `json:"messages,omitempty"`
	}
*/

func CreateGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, username, err := AUTH.GetUserFromSession(r)

	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupType := r.FormValue("type")
	title := r.FormValue("title")
	description := r.FormValue("description")

	var avatarPath string

	file, handler, err := r.FormFile("avatar")
	if err == nil {
		defer file.Close()

		fmt.Printf("Uploaded File: %+v\n", handler.Filename)
		fmt.Printf("File Size: %+v\n", handler.Size)
		fmt.Printf("MIME Header: %+v\n", handler.Header)

		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/avatarMedia/%s", fileName)

		dst, err := os.Create(savePath)
		if err != nil {
			utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
			return
		}
		defer dst.Close()

		_, err = io.Copy(dst, file)
		if err != nil {
			utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
			return
		}

		avatarPath = fmt.Sprintf("/uploads/avatarMedia/%s", fileName)

		fileExtension := filepath.Ext(handler.Filename)
		validExtensions := map[string]bool{
			".jpg":  true,
			".jpeg": true,
			".png":  true,
			".svg":  true,
			".gif":  true,
		}

		if !validExtensions[strings.ToLower(fileExtension)] {

			os.Remove(savePath)
			utils.WriteJSONError(w, "Invalid file type. Only jpg, jpeg, png, svg, gif are allowed", http.StatusBadRequest)
			return
		}
	} else if err != http.ErrMissingFile {
		utils.WriteJSONError(w, "Error processing avatar file", http.StatusBadRequest)
		return
	}

	group := models.Group{
		Leader:      username,
		Type:        groupType,
		Title:       title,
		Description: description,
		Avatar:      avatarPath,
		CreatedAt:   time.Now(),
		Members:     []string{username},
	}

	groupID, err := GROUP.CreateGroup(group)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	group.ID = groupID

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Group created successfully",
		"group":   group,
	})
}

func DeleteGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 0 {
		utils.WriteJSONError(w, "invalid groupID", http.StatusBadRequest)
		return
	}

	err = GROUP.DeleteGroup(groupID, userID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Group deleted successfully",
	})
}

func GetAllGroupsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groups, err := GROUP.GetAllGroups()
	if err != nil {
		http.Error(w, "Error getting all groups", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"groups":  groups,
	})
}

func GetMyGroupsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groups, err := GROUP.GetMyGroups(userID)
	if err != nil {
		http.Error(w, "Error getting user's groups", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"groups":  groups,
	})
}

func AddMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// make a function to make sure the user Owns the group
	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.FormValue("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 0 {
		utils.WriteJSONError(w, "invalid groupID", http.StatusBadRequest)
		return
	}

	memberUsername := r.FormValue("member_username")
	if memberUsername == "" {
		utils.WriteJSONError(w, "invalid username", http.StatusBadRequest)
		return
	}

	memberID, err := AUTH.GetIDByUsername(memberUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusBadRequest)
		return
	}

	err = GROUP.AddMemberToGroup(groupID, memberID, "")
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Member added to group successfully",
	})
}

func RemoveMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.FormValue("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 0 {
		utils.WriteJSONError(w, "invalid groupID", http.StatusBadRequest)
		return
	}

	memberUsername := r.FormValue("member_username")
	if memberUsername == "" {
		utils.WriteJSONError(w, "invalid username", http.StatusBadRequest)
		return
	}

	memberID, err := AUTH.GetIDByUsername(memberUsername)
	if err != nil {
		utils.WriteJSONError(w, "User not found", http.StatusBadRequest)
		return
	}

	err = GROUP.RemoveMemberFromGroup(groupID, memberID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Member removed from group successfully",
	})
}

func CreatePostForGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Invalid Method: Method should only be POST", http.StatusBadRequest)
		return
	}

	userID, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Error getting UserID", http.StatusUnauthorized)
		return
	}

	err = r.ParseMultipartForm(10 << 20)
	if err != nil {
		http.Error(w, "Failed to parse form: "+err.Error(), http.StatusBadRequest)
		return
	}

	categories := r.Form["categories"]
	if len(categories) == 0 {
		categories = append(categories, "general")
	} else if len(categories) == 1 && categories[0] == "" {
		categories[0] = "general"
	} else if len(categories) > 1 {
		categories = strings.Split(categories[0], ",")
		for i := 0; i < len(categories); i++ {
			if categories[i] != "music" && categories[i] != "art" && categories[i] != "games" && categories[i] != "sports" && categories[i] != "general" {
				categories = []string{"general"}
				break
			}
		}
	}

	post := models.Post{
		UserID:     userID,
		Username:   username,
		CreatedAt:  time.Now(),
		Categories: categories,
	}

	post_id, err := POST.CreatePost(post)
	if err != nil {
		utils.WriteJSONError(w, "Unable to create post", http.StatusInternalServerError)
		return
	}

	var mediaPath string

	file, handler, err := r.FormFile("media")
	if err == nil {
		defer file.Close()
		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/postsMedia/%s", fileName)
		dst, err := os.Create(savePath)
		if err != nil {
			utils.WriteJSONError(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		defer dst.Close()
		_, err = io.Copy(dst, file)
		if err != nil {
			utils.WriteJSONError(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		mediaPath = fmt.Sprintf("/uploads/postsMedia/%s", fileName)

		fileExtension := filepath.Ext(handler.Filename)
		fmt.Println(fileExtension)
		validExtensions := map[string]string{
			".jpg":  "IMAGE",
			".jpeg": "IMAGE",
			".png":  "IMAGE",
			".svg":  "IMAGE",
			".gif":  "IMAGE",
			".webp": "IMAGE",
			".mp4":  "VIDEO",
			".mov":  "VIDEO",
			".avi":  "VIDEO",
		}
		fileType, valid := validExtensions[fileExtension]
		if !valid {
			utils.WriteJSONError(w, "Invalid File Type", http.StatusSeeOther)
			return
		}

		groupIDStr := r.FormValue("group_id")
		groupID, err := strconv.Atoi(groupIDStr)
		if err != nil || groupID <= 0 {
			utils.WriteJSONError(w, "invalid group ID", http.StatusInternalServerError)
			return
		}

		media := GROUP.InsertGroupMedia(post_id, groupID, mediaPath, fileType, "post")
		if media != nil {
			utils.WriteJSONError(w, "Error inserting media into database", http.StatusInternalServerError)
			return
		}

		post.PostID = post_id

		post.Media = mediaPath
	}

	content := r.FormValue("content")
	if strings.TrimSpace(content) == "" && mediaPath == "" {
		utils.WriteJSONError(w, "Post cannot be empty", http.StatusBadRequest)
		return
	} else if len(content) > 500 {
		utils.WriteJSONError(w, "Post content exceeds 500 characters", http.StatusBadRequest)
		return
	}

	post.Content = content

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"post":    post,
	})

}

func GetAllPostsForGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	groupPosts, err := GROUP.GetAllGroupPosts(groupID)

	if err != nil {
		utils.WriteJSONError(w, "Error getting all posts", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"posts":   groupPosts,
	})
}

func DeleteGroupPostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	postIDStr := r.URL.Query().Get("post_id")
	groupIDStr := r.URL.Query().Get("group_id")

	postID, err := strconv.Atoi(postIDStr)
	if err != nil || postID <= 0 {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || postID <= 0 {
		utils.WriteJSONError(w, "Invalid group_id", http.StatusBadRequest)
		return
	}

	err = GROUP.DeleteGroupPost(postID, groupID, userID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Post deleted successfully",
	})
}

func GetAllCommentsForGroupPostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	postIDStr := r.URL.Query().Get("post_id")
	groupIDStr := r.URL.Query().Get("group_id")

	postID, err := strconv.Atoi(postIDStr)
	if err != nil || postID <= 0 {
		utils.WriteJSONError(w, "Invalid post ID", http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	comments, err := GROUP.GetAllCommentsForGroupPost(postID, groupID)
	if err != nil {
		utils.WriteJSONError(w, "Error getting comments", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":  true,
		"comments": comments,
	})
}

func GroupAddReactionHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	var req models.GroupReactionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	// Validate reaction type
	validReactions := map[string]bool{
		"LIKE": true, "LOVE": true, "HAHA": true,
		"WOW": true, "SAD": true, "ANGRY": true,
	}

	if !validReactions[req.Reaction] {
		utils.WriteJSONError(w, "Invalid reaction type", http.StatusBadRequest)
		return
	}

	switch req.Type {
	case "post":
		err = GROUP.AddReactionToGroupPost(groupID, req.ID, userID, req.Reaction)
	case "comment":
		err = GROUP.AddReactionToGroupComment(groupID, req.ID, userID, req.Reaction)
	case "chat":
		err = GROUP.AddReactionToGroupMessage(groupID, req.ID, userID, req.Reaction)
	default:
		utils.WriteJSONError(w, "Invalid type: must be 'post' or 'comment'", http.StatusBadRequest)
		return
	}

	if err != nil {
		fmt.Println(err)
		utils.WriteJSONError(w, "Failed to add reaction", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": fmt.Sprintf("Reaction added successfully to %s", req.Type),
	})
}

func CreateGroupCommentHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Invalid Request Method", http.StatusBadRequest)
		return
	}

	userID, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	content := r.FormValue("content")
	if strings.TrimSpace(content) == "" {
		utils.WriteJSONError(w, "comment cannot be empty", http.StatusBadRequest)
		return
	}

	postIDStr := r.FormValue("post_id")
	if strings.TrimSpace(postIDStr) == "" {
		utils.WriteJSONError(w, "post_id is missing", http.StatusBadRequest)
		return
	}

	postID, err := strconv.Atoi(postIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	groupIDStr := r.FormValue("post_id")
	if strings.TrimSpace(groupIDStr) == "" {
		utils.WriteJSONError(w, "post_id is missing", http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	var comment = models.GroupComment{
		GroupID:   groupID,
		PostID:    postID,
		Content:   content,
		CreatedAt: time.Now(),
		Username:  username,
	}

	commentID, err := GROUP.CreateGroupComment(userID, comment)
	if err != nil {
		utils.WriteJSONError(w, "Failed to create comment", http.StatusInternalServerError)
		return
	}

	comment.ID = commentID

	var mediaPath string

	file, handler, err := r.FormFile("media")
	if err == nil {
		defer file.Close()
		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/commentsMedia/%s", fileName)
		dst, err := os.Create(savePath)
		if err != nil {
			utils.WriteJSONError(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		defer dst.Close()
		_, err = io.Copy(dst, file)
		if err != nil {
			utils.WriteJSONError(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		mediaPath = fmt.Sprintf("/uploads/commentsMedia/%s", fileName)

		// mediaPath = fmt.Sprintf("./internal/database/uploads/commentsMedia/%s", fileName)

		fileExtension := filepath.Ext(handler.Filename)
		fmt.Println(fileExtension)
		// Check file extension
		validExtensions := map[string]string{
			".jpg":  "IMAGE",
			".jpeg": "IMAGE",
			".png":  "IMAGE",
			".svg":  "IMAGE",
			".gif":  "IMAGE",
			".webp": "IMAGE",
			".mp4":  "VIDEO",
			".mov":  "VIDEO",
			".avi":  "VIDEO",
		}

		fileType, valid := validExtensions[fileExtension]
		if !valid {
			utils.WriteJSONError(w, "Invalid File Type", http.StatusSeeOther)
			return
		}

		err = POST.InsertMedia(commentID, mediaPath, fileType, "comment")
		if err != nil {
			utils.WriteJSONError(w, "Error inserting media into database", http.StatusInternalServerError)
			return
		}
	}

	comment.Media = mediaPath

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"comment": comment,
	})
}

func GetAllGroupMessagesHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	messages, err := GROUP.GetAllGroupMessages(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Error getting all messages", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":  true,
		"messages": messages,
	})
}
