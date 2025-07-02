package group

import (
	"log"
	"net/http"
	"os"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
	"time"
)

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

	content := strings.TrimSpace(r.FormValue("content"))
	categories := utils.GetCategories(r)

	if len(content) > 500 {
		utils.WriteJSONError(w, "Post content exceeds 500 characters", http.StatusBadRequest)
		return
	}

	// Handle optional file upload (deferred save)
	media, err := utils.HandleMedia(r, "postsMedia", "media")
	if err != nil {
		log.Println(err)
		utils.WriteJSONError(w, "Invalid Media", 400)
	}

	if content == "" && media.MediaPath == "" {
		utils.WriteJSONError(w, "Post cannot be empty", http.StatusBadRequest)
		return
	}

	log.Println(media)

	defer func() {
		if media.TempFile != nil {
			media.TempFile.Close()
			os.Remove(media.TempFile.Name())
		}
	}()

	// Now we can insert post in DB
	post := models.GroupPost{
		UserID:     userID,
		GroupID:    groupID,
		Username:   username,
		CreatedAt:  time.Now(),
		Content:    content,
		Media:      media.MediaPath,
		Categories: categories,
	}

	postID, err := GROUP.CreatePostForGroup(post)
	if err != nil {
		utils.WriteJSONError(w, "Unable to create post", http.StatusInternalServerError)
		return
	}
	post.PostID = postID

	// Only save media if post creation succeeded
	if media.TempFile != nil {
		if err := os.Rename(media.TempFile.Name(), media.SavePath); err != nil {
			// If rename fails, consider deleting post to avoid inconsistency
			log.Println(err)
			utils.WriteJSONError(w, "Failed to save uploaded file", http.StatusInternalServerError)
			return
		}

		if err := GROUP.InsertGroupMedia(postID, groupID, media.MediaPath, media.FileType, "post"); err != nil {
			utils.WriteJSONError(w, "Error inserting media metadata", http.StatusInternalServerError)
			return
		}
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"post":    post,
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

func GetAllPostsForGroupHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		utils.WriteJSONError(w, "Invalid request method", http.StatusMethodNotAllowed)
		return
	}

	userID, _, err := AUTH.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Unauthorized User", http.StatusUnauthorized)
		return
	}

	groupIDStr := r.URL.Query().Get("group_id")
	groupID, err := strconv.Atoi(groupIDStr)
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "Invalid group_id parameter. Must be a positive integer", http.StatusBadRequest)
		return
	}

	ok, err := GROUP.IsUserInGroup(userID, groupID) 
	if err != nil {
		utils.WriteJSONError(w, "Error checking group membership", http.StatusInternalServerError)
		return
	}
	if !ok {
		utils.WriteJSONError(w, "You are not a member in this group", http.StatusForbidden)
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

	posts, totalPosts, err := GROUP.GetAllGroupPosts(groupID, limit, offset)
	if err != nil {
		if err.Error() == "Invalid page number" && page == 1 {
			utils.RespondWithJSON(w, 200, map[string]any{
				"success": true,
				"message": "No Posts Yet!",
			})
			return
		} else if err.Error() == "Invalid page number" {
			utils.WriteJSONError(w, "Page Not Found", http.StatusNotFound)
			return
		}
		utils.WriteJSONError(w, "Error getting posts", http.StatusInternalServerError)
		return
	}

	pagination.TotalCount = totalPosts

	pagination.TotalPages = (pagination.TotalCount + limit - 1) / limit
	pagination.HasNext = page < pagination.TotalPages

	pagination.CurrentPage = page

	utils.RespondWithJSON(w, 200, map[string]any{
		"success": true,
		"posts":   posts,
		"pagination": pagination,
	})
}
