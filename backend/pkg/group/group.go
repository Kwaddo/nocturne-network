package group

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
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

	userID, username, err := AUTH.GetUserFromSession(r)

	if err != nil {
		http.Error(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	title := r.FormValue("title")
	description := r.FormValue("description")

	var avatarPath string

	group := models.Group{
		LeaderID:    userID,
		Leader:      username,
		Title:       title,
		Description: description,
		CreatedAt:   time.Now(),
	}

	file, handler, err := r.FormFile("avatar")
	if err == nil {
		defer file.Close()

		fmt.Printf("Uploaded File: %+v\n", handler.Filename)
		fmt.Printf("File Size: %+v\n", handler.Size)
		fmt.Printf("MIME Header: %+v\n", handler.Header)

		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/avatarMedia/%s", fileName)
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

		groupID, err := GROUP.CreateGroup(group)
		if err != nil {
			utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}

		group.ID = groupID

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

		group.Avatar = avatarPath

	} else if err != http.ErrMissingFile {
		utils.WriteJSONError(w, "Error processing avatar file", http.StatusBadRequest)
		return
	}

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
		utils.WriteJSONError(w, "Group not found", http.StatusBadRequest)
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
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groups, err := GROUP.GetAllGroups()
	if err != nil || groups == nil {
		utils.RespondWithJSON(w, 200, map[string]any{
			"success": true,
			"groups":  "No Groups Found!",
		})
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
	userID, _, err := AUTH.GetUserFromSession(r)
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

	leaderID, err := GROUP.GetGroupLeader(groupID)
	if leaderID != userID || err != nil {
		utils.WriteJSONError(w, "You are not the group leader, get out!!!", http.StatusBadRequest)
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

	userID, _, err := AUTH.GetUserFromSession(r)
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

	leaderID, err := GROUP.GetGroupLeader(groupID)
	if leaderID != userID || err != nil {
		utils.WriteJSONError(w, "You are not the group leader, get out!!!", http.StatusBadRequest)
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
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Invalid Method: Only POST is allowed", http.StatusBadRequest)
		return
	}

	userID, username, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized: Invalid session", http.StatusUnauthorized)
		return
	}

	if err := r.ParseMultipartForm(10 << 20); err != nil {
		utils.WriteJSONError(w, "Failed to parse form: "+err.Error(), http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(r.FormValue("group_id"))
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group ID", http.StatusBadRequest)
		return
	}

	// Parse and validate categories
	categories := utils.ParseCategories(r.FormValue("categories"))

	content := strings.TrimSpace(r.FormValue("content"))
	mediaPath := ""
	fileType := ""

	// Handle optional file upload
	file, handler, err := r.FormFile("media")
	if err == nil {
		defer file.Close()

		fileExtension := filepath.Ext(handler.Filename)
		allowedTypes := map[string]string{
			".jpg": "IMAGE", ".jpeg": "IMAGE", ".png": "IMAGE", ".svg": "IMAGE", ".gif": "IMAGE", ".webp": "IMAGE",
			".mp4": "VIDEO", ".mov": "VIDEO", ".avi": "VIDEO",
		}

		_, ok := allowedTypes[strings.ToLower(fileExtension)]
		if !ok {
			utils.WriteJSONError(w, "Invalid File Type", http.StatusSeeOther)
			return
		}

		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := filepath.Join("./internal/database/uploads/postsMedia", fileName)
		mediaPath = "/uploads/postsMedia/" + fileName

		dst, err := os.Create(savePath)
		if err != nil {
			utils.WriteJSONError(w, "Error saving file", http.StatusInternalServerError)
			return
		}
		defer dst.Close()

		if _, err = io.Copy(dst, file); err != nil {
			utils.WriteJSONError(w, "Error saving file", http.StatusInternalServerError)
			return
		}
	}

	if content == "" && mediaPath == "" {
		utils.WriteJSONError(w, "Post cannot be empty", http.StatusBadRequest)
		return
	}
	if len(content) > 500 {
		utils.WriteJSONError(w, "Post content exceeds 500 characters", http.StatusBadRequest)
		return
	}

	post := models.GroupPost{
		UserID:     userID,
		Username:   username,
		CreatedAt:  time.Now(),
		Content:    content,
		Media:      mediaPath,
		Categories: categories,
	}

	postID, err := GROUP.CreatePostForGroup(groupID, post)
	if err != nil {
		log.Println(err)
		utils.WriteJSONError(w, "Unable to create post", http.StatusInternalServerError)
		return
	}
	post.PostID = postID

	if mediaPath != "" {
		err = GROUP.InsertGroupMedia(postID, groupID, mediaPath, fileType, "post")
		if err != nil {
			utils.WriteJSONError(w, "Error inserting media into database", http.StatusInternalServerError)
			return
		}
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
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

func GetGroupInfoHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	_, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group_id", http.StatusBadRequest)
		return
	}

	groupInfo, err := GROUP.GetGroupInfo(groupID)
	if err != nil {
		utils.WriteJSONError(w, "Cannot get group info", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":    true,
		"group_info": groupInfo,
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
	log.Println(postIDStr)
	groupIDStr := r.URL.Query().Get("group_id")

	postID, err := strconv.Atoi(postIDStr)
	if err != nil || postID <= 0 {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID <= 0 {
		utils.WriteJSONError(w, "Invalid group_id", http.StatusBadRequest)
		return
	}

	if err = GROUP.DeleteGroupPost(postID, userID, groupID); err != nil {
		if err.Error() == "post not found!" {
			utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
			return
		}
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	log.Println(err)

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

	if _, _, err := AUTH.GetUserFromSession(r); err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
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
		if err.Error() == "Post is not found in group" {
			utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
			return
		}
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
		err = GROUP.AddReactionToGroupPost(req, userID)
	case "comment":
		err = GROUP.AddReactionToGroupComment(req, userID)
	case "chat":
		if r.URL.Path == "/api/group/chat/add-reaction" {
			err = GROUP.AddReactionToGroupMessage(req, userID)
		} else {
			utils.WriteJSONError(w, "Invalid path to add reaction for chat message", http.StatusBadRequest)
			return
		}
	default:
		utils.WriteJSONError(w, "Invalid type: must be 'post' or 'comment'", http.StatusBadRequest)
		return
	}

	if err != nil {
		fmt.Println(err)
		utils.WriteJSONError(w, err.Error(), http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"message": fmt.Sprintf("Reaction added successfully to %s", req.Type),
	})
}

func CreateGroupCommentHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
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

	groupIDStr := r.FormValue("group_id")
	if strings.TrimSpace(groupIDStr) == "" {
		utils.WriteJSONError(w, "group_id is missing", http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	var comment = models.GroupComment{
		GroupID:   groupID,
		UserID:    userID,
		PostID:    postID,
		Content:   content,
		CreatedAt: time.Now(),
		Username:  username,
	}

	commentID, err := GROUP.CreateGroupComment(comment)
	if err != nil {
		log.Println(err)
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

		err = GROUP.InsertGroupMedia(commentID, groupID, mediaPath, fileType, "comment")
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
