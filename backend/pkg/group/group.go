package group

import "net/http"

/*
	mux.HandleFunc("/api/group/create", group.CreateGroupHandler)
	mux.HandleFunc("/api/group/delete", group.DeleteGroupHandler)
	mux.HandleFunc("/api/group/get-all-groups", group.GetAllGroupsHandler)
	mux.HandleFunc("/api/group/my-groups", group.GetMyGroupsHandler)
	mux.HandleFunc("/api/group/add-members", group.AddMemberToGroupHandler)
	mux.HandleFunc("/api/group/remove-members", group.RemoveMemberToGroupHandler)
	mux.HandleFunc("/api/group/post/create", group.CreatePostForGroupHandler)
	mux.HandleFunc("/api/group/post/get-posts", group.GetAllPostsForGroupHandler)
	mux.HandleFunc("/api/group/post/get-comments", group.GetAllCommentsForGroupHandler)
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
	
}
func DeleteGroupHandler(w http.ResponseWriter, r *http.Request) {
}
func GetAllGroupsHandler(w http.ResponseWriter, r *http.Request) {
}
func GetMyGroupsHandler(w http.ResponseWriter, r *http.Request) {
}
func AddMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
}
func RemoveMemberToGroupHandler(w http.ResponseWriter, r *http.Request) {
}
func CreatePostForGroupHandler(w http.ResponseWriter, r *http.Request) {
}
func GetAllPostsForGroupHandler(w http.ResponseWriter, r *http.Request) {
}
func DeleteGroupPostHandler(w http.ResponseWriter, r *http.Request) {
}
func GetAllCommentsForGroupHandler(w http.ResponseWriter, r *http.Request) {
}
func GroupAddReactionHandler(w http.ResponseWriter, r *http.Request) {
}
func CreateGroupCommentHandler(w http.ResponseWriter, r *http.Request) {
}
func GetAllGroupMessagesHandler(w http.ResponseWriter, r *http.Request) {
}
