package database

import (
	"database/sql"
	"fmt"

	mig "socialnetwork/internal/database/db"
)

var DB *sql.DB

func SetDB(db *sql.DB) {
	DB = db
}

func InitDB() error {
	// db, err := mig.ConnectDB("../database/db/app.db")
	db, err := mig.ConnectDB("internal/database/db/app.db")
	if err != nil {
		return fmt.Errorf("Failed to connect to database: %v", err)
	}

	if err := mig.ApplyMigrations(db); err != nil {
		return fmt.Errorf("Migration failed: %v", err)
	}

	SetDB(db)
	return nil
}
