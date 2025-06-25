package server

import (
	"log"
	"net/http"
	mid "socialnetwork/internal/middleware"
	"socialnetwork/pkg/auth"
	"socialnetwork/pkg/messages"
	"socialnetwork/pkg/post"
	"socialnetwork/pkg/websocket"
)

func RoutesHandler() {
	mux := http.NewServeMux()

	// auth routes
	mux.HandleFunc("/api/auth/login", auth.LoginHandler)
	mux.HandleFunc("/api/auth/logout", auth.LogoutHandler)
	mux.HandleFunc("/api/auth/register", auth.RegisterHandler)
	mux.HandleFunc("/api/auth/validate", auth.ValidateSessionHandler)
	mux.HandleFunc("/api/auth/me", auth.GetUserInfoHandler)

	// websocket route
	mux.HandleFunc("/ws", websocket.HandleWebSocket)

	// chat related routes
	mux.HandleFunc("/api/chat/get-all-messages", messages.GetAllMessagesForUser)

	// post related routes
	mux.HandleFunc("/api/post/create", post.CreatePostHandler)
	mux.HandleFunc("/api/post/get-posts", post.GetAllPostsHandler)
	mux.HandleFunc("/api/post/get-comments", post.GetAllCommentsHandler)
	mux.HandleFunc("/api/post/delete", post.DeletePostHandler)
	mux.HandleFunc("/api/post/add-reaction", post.AddReactionHandler)
	mux.HandleFunc("/api/post/comment", post.CreateCommentHandler)

	mux.Handle("/uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("./internal/database/uploads/"))))

	handler := mid.CorsMiddleware(mux)

	log.Println("Backend Server is running on port :8080")
	http.ListenAndServe(":8080", handler)
}
