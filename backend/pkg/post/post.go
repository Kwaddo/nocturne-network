package post

import (
	"fmt"
	"io"
	"net/http"
	"os"
	dbfuncs "socialnetwork/internal/database/db_funcs"
	"socialnetwork/internal/models"
	"socialnetwork/internal/utils"
	"strings"
	"time"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		utils.WriteJSONError(w, "Invalid Method: Method should only be POST", http.StatusBadRequest)
		return
	}

	err := r.ParseMultipartForm(10 << 20)
	if err != nil {
		http.Error(w, "Failed to parse form: "+err.Error(), http.StatusBadRequest)
		return
	}

	content := r.FormValue("content")
	if strings.TrimSpace(content) == "" {
		utils.WriteJSONError(w, "Post cannot be empty", http.StatusBadRequest)
		return
	}

	var imagePath string

	file, handler, err := r.FormFile("image")
	if err == nil {
		defer file.Close()
		timestamp := time.Now().UnixNano()
		fileName := fmt.Sprintf("%d_%s", timestamp, handler.Filename)
		savePath := fmt.Sprintf("./internal/database/uploads/%s", fileName)
		dst, err := os.Create(savePath)
		if err != nil {
			http.Error(w, "Error saving image", http.StatusInternalServerError)
			return
		}
		defer dst.Close()
		_, err = io.Copy(dst, file)
		if err != nil {
			http.Error(w, "Error saving image", http.StatusInternalServerError)
			return
		}

		imagePath = fmt.Sprintf("./internal/database/uploads/%s", fileName)
	}

	userID, username, err := dbfuncs.GetUserFromSession(r)
	if err != nil {
		utils.WriteJSONError(w, "Error getting UserID", http.StatusUnauthorized)
		return
	}

	categories := r.Form["categories"]
	if len(categories) == 1 && categories[0] == "" {
		categories[0] = "general"
	} else {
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
		Content:    content,
		CreatedAt:  time.Now(),
		Categories: categories,
		Image:      imagePath,
	}

	post_id, err := dbfuncs.Create(post)
	if err != nil {
		utils.WriteJSONError(w, "Unable to create post", http.StatusInternalServerError)
		return
	}

	post.PostID = post_id

	utils.RespondWithJSON(w, 200, map[string]any{
		"success" : true,
		"post" : post,
	})

}
