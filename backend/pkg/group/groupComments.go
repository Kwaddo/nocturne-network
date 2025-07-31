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

	if err := r.ParseMultipartForm(10 << 20); err != nil {
		utils.WriteJSONError(w, "Failed to parse form: "+err.Error(), http.StatusBadRequest)
		return
	}

	postID, err := strconv.Atoi(r.FormValue("post_id"))
	if err != nil || postID <= 0 {
		utils.WriteJSONError(w, "Invalid or missing post_id", http.StatusBadRequest)
		return
	}

	content := strings.TrimSpace(r.FormValue("content"))

	if len(content) > 500 {
		utils.WriteJSONError(w, "Comment content exceeds 500 characters", http.StatusBadRequest)
		return
	}

	groupID, err := strconv.Atoi(r.FormValue("group_id"))
	if err != nil || groupID < 1 {
		utils.WriteJSONError(w, "Invalid or missing group_id", http.StatusBadRequest)
		return
	}

	comment := models.GroupComment{
		GroupID:   groupID,
		UserID:    userID,
		PostID:    postID,
		Content:   content,
		CreatedAt: time.Now(),
		Username:  username,
	}

	media, err := utils.HandleMedia(r, "commentsMedia", "media")
	if err != nil {
		utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
		return
	}
	defer func() {
		if media.TempFile != nil {
			media.TempFile.Close()
			os.Remove(media.TempFile.Name())
		}
	}()

	if comment.Content == "" && media.MediaPath == "" {
		utils.WriteJSONError(w, "Comment cannot be empty", http.StatusBadRequest)
		return
	}

	commentID, err := GROUP.CreateGroupComment(comment)
	if err != nil {
		log.Println(err)
		if err.Error() == "post not found" {
			utils.WriteJSONError(w, "Post not found or invalid group_id", http.StatusBadRequest)
			return
		}
		utils.WriteJSONError(w, "Failed to create comment", http.StatusInternalServerError)
		return
	}
	comment.ID = commentID

	// Handle media upload (optional)

	// Move and save media file only after DB success
	if media.TempFile != nil {
		media.TempFile.Close()
		if err := utils.SafeMove(media.TempFile.Name(), media.SavePath); err != nil {
			utils.WriteJSONError(w, "Failed to save avatar", http.StatusInternalServerError)
			return
		}

		err = GROUP.InsertGroupMedia(commentID, groupID, media.MediaPath, media.FileType, "comment")
		if err != nil {
			utils.WriteJSONError(w, "Error inserting media into database", http.StatusInternalServerError)
			return
		}

		comment.Media = media.MediaPath
	}

	utils.RespondWithJSON(w, http.StatusOK, map[string]any{
		"success": true,
		"comment": comment,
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
			utils.WriteJSONError(w, err.Error(), http.StatusBadRequest)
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
