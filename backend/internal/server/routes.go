package server

import (
	"log"
	"net/http"
	mid "socialnetwork/internal/middleware"
	auth "socialnetwork/pkg/auth"
)

func RoutesHandler() {
	mux := http.NewServeMux()

	mux.HandleFunc("/api/auth/login", auth.LoginHandler)
	mux.HandleFunc("/api/auth/logout", auth.LogoutHandler)
	mux.HandleFunc("/api/auth/register", auth.RegisterHandler)
	mux.HandleFunc("/api/auth/validate", auth.ValidateSessionHandler)
	mux.HandleFunc("/api/auth/me", auth.GetUserInfoHandler)
	// mux.HandleFunc("/api/data", dataHandler)

	handler := mid.CorsMiddleware(mux)

	log.Println("Backend Server is running on port :8080")
	http.ListenAndServe(":8080", handler)
}
