package post

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/MESSAGE"
	"socialnetwork/internal/database/dbFunctions/POST"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
	"time"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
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
			utils.WriteJSONError(w, "Invalid File Type", http.StatusBadRequest)
			return
		}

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

		media := POST.InsertMedia(post_id, mediaPath, fileType, "post")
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

func DeletePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodDelete {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "User is Unauthorized", http.StatusUnauthorized)
		return
	}

	postIDStr := r.URL.Query().Get("post_id")
	if postIDStr == "" {
		utils.WriteJSONError(w, "missing post_id", http.StatusBadRequest)
		return
	}

	postID, err := strconv.Atoi(postIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	err = POST.DeletePost(postID, userID)
	if err != nil {
		utils.WriteJSONError(w, err.Error(), 500)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"message": "Post Deleted Successfully!",
	})
}

func GetAllPostsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	pageStr := r.URL.Query().Get("page")
	page := 1

	if pageStr != "" {
		parsedPage, err := strconv.Atoi(pageStr)
		if err != nil || parsedPage < 1 {
			utils.WriteJSONError(w, "Invalid page parameter. Must be a positive integer", http.StatusBadRequest)
			return
		}
		page = parsedPage
	}

	limit := 10
	offset := (page - 1) * limit

	posts, totalCount, err := POST.GetAllPosts(limit, offset)
	if err != nil {
		utils.WriteJSONError(w, "Error getting posts", http.StatusInternalServerError)
		return
	}

	totalPages := (totalCount + limit - 1) / limit
	hasNext := page < totalPages

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"posts":   posts,
		"pagination": map[string]any{
			"current_page": page,
			"total_pages":  totalPages,
			"total_posts":  totalCount,
			"has_next":     hasNext,
		},
	})
}

func GetAllCommentsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	postIDStr := r.URL.Query().Get("post_id")
	if postIDStr == "" {
		utils.WriteJSONError(w, "missing post_id", http.StatusBadRequest)
		return
	}

	postID, err := strconv.Atoi(postIDStr)
	if err != nil {
		utils.WriteJSONError(w, "Invalid post_id", http.StatusBadRequest)
		return
	}

	comments, err := POST.GetAllComment(postID)

	if err != nil {
		utils.WriteJSONError(w, "Error getting all posts", http.StatusInternalServerError)
		return
	}

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":  true,
		"comments": comments,
	})
}

func AddReactionHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var req models.ReactionRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		utils.WriteJSONError(w, "Invalid request body", http.StatusBadRequest)
		return
	}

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
		err = POST.AddReactionToPost(req.ID, userID, req.Reaction)
	case "comment":
		err = POST.AddReactionToComment(req.ID, userID, req.Reaction)
	case "chat":
		err = MESSAGE.AddReactionToMessage(req.ID, userID, req.Reaction)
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

func CreateCommentHandler(w http.ResponseWriter, r *http.Request) {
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

	var comment = models.Comment{
		PostID:    postID,
		UserID: userID,
		Content:   content,
		CreatedAt: time.Now(),
		Username:  username,
	}

	commentID, err := POST.CreateComment(comment)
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
