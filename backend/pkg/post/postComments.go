package post

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/POST"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strconv"
	"strings"
	"time"
)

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
		UserID:    userID,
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
