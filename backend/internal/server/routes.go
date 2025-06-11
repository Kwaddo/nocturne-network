package server

import (
	"log"
	"net/http"
	mid "socialnetwork/internal/middleware"
	auth "socialnetwork/pkg/auth"
)

func RoutesHandler() {
	mux := http.NewServeMux()

	mux.HandleFunc("/auth/login", auth.LoginHandler)
	mux.HandleFunc("/auth/logout", auth.LogoutHandler)
	mux.HandleFunc("/auth/register", auth.RegisterHandler)
	mux.HandleFunc("/auth/validate", auth.ValidateSessionHandler)
	mux.HandleFunc("/auth/me", auth.GetUserInfoHandler)
	// mux.HandleFunc("/api/data", dataHandler)

	handler := mid.CorsMiddleware(mux)

	log.Println("Backend Server is running on port :8080")
	http.ListenAndServe(":8080", handler)
}
