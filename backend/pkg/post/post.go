package post

import (
	"log"
	"net/http"
	"os"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/POST"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
	"time"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		utils.WriteJSONError(w, "Invalid Method: Method should only be POST", http.StatusBadRequest)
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

	// Validate content
	content := strings.TrimSpace(r.FormValue("content"))

	if len(content) > 500 {
		utils.WriteJSONError(w, "Post content exceeds 500 characters", http.StatusBadRequest)
		return
	}

	// Validate categories
	categories := utils.GetCategories(r)

	media, err := utils.HandleMedia(r, "postsMedia", "media")
	if err != nil {
		utils.WriteJSONError(w, "Invalid Media", 400)
		return
	}

	if content == "" && media.MediaPath == "" {
		utils.WriteJSONError(w, "Post cannot be empty", http.StatusBadRequest)
		return
	}

	defer func() {
		if media.TempFile != nil {
			media.TempFile.Close()
			os.Remove(media.TempFile.Name())
		}
	}()

	postType := r.FormValue("type")

	post := models.Post{
		UserID:     userID,
		Username:   username,
		CreatedAt:  time.Now(),
		Categories: categories,
		Content:    content,
		Media:      media.MediaPath, // add path only if media exists
		PostType:   postType,
	}

	postID, err := POST.CreatePost(post)
	if err != nil {
		utils.WriteJSONError(w, "Unable to create post", http.StatusInternalServerError)
		return
	}
	post.PostID = postID

	// If media exists, move to final destination & insert into DB
	if media.TempFile != nil {
		media.TempFile.Close()
		if err := utils.SafeMove(media.TempFile.Name(), media.SavePath); err != nil {
			log.Println(err)
			utils.WriteJSONError(w, "Failed to save uploaded file", http.StatusInternalServerError)
			return
		}

		if err := POST.InsertMedia(postID, media.MediaPath, media.FileType, "post"); err != nil {
			utils.WriteJSONError(w, "Error inserting media metadata", http.StatusInternalServerError)
			return
		}
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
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

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized", http.StatusUnauthorized)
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

	var pagination models.Pagination

	posts, totalPosts, err := POST.GetAllPosts(userID, limit, offset)
	if err != nil {
		utils.WriteJSONError(w, "Error getting posts", http.StatusInternalServerError)
		return
	}

	pagination.TotalCount = totalPosts

	pagination.TotalPages = (pagination.TotalCount + limit - 1) / limit
	pagination.HasNext = page < pagination.TotalPages

	pagination.CurrentPage = page

	utils.RespondWithJSON(w, 200, map[string]any{
		"success":    true,
		"posts":      posts,
		"pagination": pagination,
	})
}
