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

func CreateCommentHandler(w http.ResponseWriter, r *http.Request) {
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

	content := strings.TrimSpace(r.FormValue("content"))

	if len(content) > 500 {
		utils.WriteJSONError(w, "Comment content exceeds 500 characters", http.StatusBadRequest)
		return
	}

	postID, err := strconv.Atoi(r.FormValue("post_id"))
	if err != nil || postID <= 0 {
		utils.WriteJSONError(w, "Invalid or missing post_id", http.StatusBadRequest)
		return
	}

	_, header, _ := r.FormFile("media")
	hasMedia := header != nil
	hasContent := content != ""

	if hasMedia && hasContent {
		utils.WriteJSONError(w, "You can either upload media or write content, not both.", http.StatusBadRequest)
		return
	}

	_, userInfo, err := AUTH.GetUserInfo(username)
	if err != nil {
		log.Println("Error fetching user info:", err)
		return
	}

	comment := models.Comment{
		UserID:     userID,
		Username:   username,
		PostID:     postID,
		UserAvatar: userInfo.Avatar,
		Content:    content,
		CreatedAt:  time.Now(),
	}

	commentID, err := POST.CreateComment(comment)
	if err != nil {
		log.Println(err)
		if err.Error() == "FOREIGN KEY constraint failed" {
			utils.WriteJSONError(w, "Post not found", http.StatusBadRequest)
			return
		}
		utils.WriteJSONError(w, "Failed to create comment", http.StatusInternalServerError)
		return
	}

	comment.ID = commentID

	// Handle media upload (optional)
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

	// Move and save media file only after DB success
	if media.TempFile != nil {
		media.TempFile.Close()
		if err := utils.SafeMove(media.TempFile.Name(), media.SavePath); err != nil {
			utils.WriteJSONError(w, "Failed to save media file", http.StatusInternalServerError)
			return
		}

		err = POST.InsertMedia(commentID, media.MediaPath, media.FileType, "comment")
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
