package main

import (
	"encoding/json"
	"log"
	"net/http"
	mig "socialnetwork/internal"
)

type Data struct {
	Message string `json:"message"`
}

func dataHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(Data{Message: "Hello from Go Backend!"})
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	db, err := mig.ConnectDB("internal/app.db")
	if err != nil {
		log.Printf("Failed to connect to database: %v", err)
		return
	}
	defer db.Close()

	if err := mig.ApplyMigrations(db); err != nil {
		log.Printf("Migration failed: %v", err)
		return
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/api/data", dataHandler)

	handler := corsMiddleware(mux)

	log.Println("Server is running on port :8080")
	http.ListenAndServe(":8080", handler)
}
