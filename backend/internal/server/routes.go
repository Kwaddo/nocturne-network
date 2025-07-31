package server

import (
	"fmt"
	"log"
	"net/http"
	"os"
	mid "socialnetwork/internal/middleware"
	"socialnetwork/pkg/auth"
	"socialnetwork/pkg/cert"
	"socialnetwork/pkg/connections"
	"socialnetwork/pkg/group"
	"socialnetwork/pkg/messages"
	"socialnetwork/pkg/notifications"
	"socialnetwork/pkg/post"
	"socialnetwork/pkg/profile"
	"socialnetwork/pkg/websocket"
)

func RoutesHandler() {
	mux := http.NewServeMux()

	// auth routes
	mux.HandleFunc("/api/auth/register", auth.RegisterHandler)
	mux.HandleFunc("/api/auth/login", auth.LoginHandler)
	mux.HandleFunc("/api/auth/logout", auth.LogoutHandler)
	mux.HandleFunc("/api/auth/validate", auth.ValidateSessionHandler)
	mux.HandleFunc("/api/auth/me", auth.GetUserInfoHandler)

	// websocket route
	mux.HandleFunc("/ws", websocket.HandleWebSocket)

	// chat related routes
	mux.HandleFunc("/api/chat/get-all-messages", messages.GetAllMessagesForUser)
	mux.HandleFunc("/api/chat/add-reaction", post.AddReactionHandler)

	// group related routes
	mux.HandleFunc("/api/group/create", group.CreateGroupHandler)
	mux.HandleFunc("/api/group/delete", group.DeleteGroupHandler)
	mux.HandleFunc("/api/group/get", group.GetAllGroupsHandler)
	mux.HandleFunc("/api/group/my-groups", group.GetMyGroupsHandler)
	mux.HandleFunc("/api/group/get-members", group.GetGroupMembersHandler)
	mux.HandleFunc("/api/group/join-group", group.JoinGroupHandler)
	mux.HandleFunc("/api/group/request-join", group.RequestMemberToGroupHandler)
	mux.HandleFunc("/api/group/invite", group.InviteMemberToGroupHandler)
	mux.HandleFunc("/api/group/decline-invite", group.DeclineGroupRequestHandler)
	mux.HandleFunc("/api/group/remove-members", group.RemoveMemberToGroupHandler)
	mux.HandleFunc("/api/group/leave", group.LeaveGroupHandler)
	// group posts routes
	mux.HandleFunc("/api/group/post/create", group.CreatePostForGroupHandler)
	mux.HandleFunc("/api/group/post/delete", group.DeleteGroupPostHandler)
	mux.HandleFunc("/api/group/post/get", group.GetAllPostsForGroupHandler)
	mux.HandleFunc("/api/group/post/comment", group.CreateGroupCommentHandler)
	mux.HandleFunc("/api/group/post/get-comments", group.GetAllCommentsForGroupPostHandler)
	mux.HandleFunc("/api/group/post/add-reaction", group.GroupAddReactionHandler)
	// group messages routes
	mux.HandleFunc("/api/group/chat/get-all-messages", group.GetAllGroupMessagesHandler)
	mux.HandleFunc("/api/group/chat/add-reaction", group.GroupAddReactionHandler)
	// group events routes
	mux.HandleFunc("/api/group/events/create", group.CreateGroupEventHandler)
	mux.HandleFunc("/api/group/events/get", group.GetGroupEventsHandler)
	mux.HandleFunc("/api/group/events/delete", group.DeleteGroupEventHandler)
	mux.HandleFunc("/api/group/events/reaction", group.ReactToGroupEventHandler)

	// post related routes
	mux.HandleFunc("/api/post/create", post.CreatePostHandler)
	mux.HandleFunc("/api/post/get-posts", post.GetAllPostsHandler)
	mux.HandleFunc("/api/post/get-comments", post.GetAllCommentsHandler)
	mux.HandleFunc("/api/post/delete", post.DeletePostHandler)
	mux.HandleFunc("/api/post/add-reaction", post.AddReactionHandler)
	mux.HandleFunc("/api/post/comment", post.CreateCommentHandler)

	// notification related routes
	mux.HandleFunc("/api/notifications/get", notifications.GetNotifications)
	mux.HandleFunc("/api/notifications/mark-all-as-seen", notifications.MarkAllNotificationsAsSeen)

	// connections related routes
	mux.HandleFunc("/api/connections/get-following-list", connections.GetFollowingListHandler)
	mux.HandleFunc("/api/connections/get-followers", connections.GetFollowersHandler)
	mux.HandleFunc("/api/connections/add-follow-request", connections.AddFollowRequestHandler)
	mux.HandleFunc("/api/connections/delete-follow-request", connections.DeleteFollowRequestHandler)
	mux.HandleFunc("/api/connections/accept-follow-request", connections.AcceptFollowRequestHandler)
	mux.HandleFunc("/api/connections/reject-follow-request", connections.RejectFollowRequestHandler)
	mux.HandleFunc("/api/connections/get-follow-requests", connections.GetFollowRequestsHandler)
	mux.HandleFunc("/api/connections/unfollow", connections.UnfollowUserHandler)
	mux.HandleFunc("/api/connections/remove-follower", connections.RemoveFollowerUserHandler)
	mux.HandleFunc("/api/connections/toggle-close-friend", connections.UpdateCloseFriendHandler)

	// profile related routes
	mux.HandleFunc("/api/profile", profile.GetUserProfile)
	mux.HandleFunc("/api/profile/edit", profile.EditUserProfile)
	mux.HandleFunc("/api/profile/search", profile.SearchUsers)

	// uploades route
	mux.Handle("/uploads/", http.StripPrefix("/uploads/", http.FileServer(http.Dir("./internal/database/uploads/"))))

	// middlewares
	handler := mid.CorsMiddleware(mux)
	certPath := "./internal/cert/cert.pem"
	keyPath := "./internal/cert/key.pem"

	// Check if cert and key files exist, if not generate them
	if _, err := os.Stat(certPath); os.IsNotExist(err) {
		if err := cert.GenerateSelfSignedCert(certPath, keyPath); err != nil {
			fmt.Println("Failed to generate self-signed certificate:", err)
			return
		}
	}
	log.Println("Backend Server is running on port :8080")
	http.ListenAndServeTLS(":8080", "./internal/cert/cert.pem", "./internal/cert/key.pem", handler)
}
