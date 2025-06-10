package server

import (
	"log"
	mig "socialnetwork/internal/database/db"
)

func InitServer() {
	// db, err := mig.ConnectDB("../database/db/app.db")
	db, err := mig.ConnectDB("internal/database/db/app.db")
	if err != nil {
		log.Printf("Failed to connect to database: %v", err)
		return
	}
	defer db.Close()
	if err := mig.ApplyMigrations(db); err != nil {
		log.Printf("Migration failed: %v", err)
		return
	}
}
