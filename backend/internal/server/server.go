package server

import (
	"fmt"
	mig "socialnetwork/internal/database/db"
	dbfuncs "socialnetwork/internal/database/db_funcs"
)

func InitServer() error {
	// db, err := mig.ConnectDB("../database/db/app.db")
	db, err := mig.ConnectDB("internal/database/db/app.db")
	if err != nil {
		return fmt.Errorf("Failed to connect to database: %v", err)
	}

	if err := mig.ApplyMigrations(db); err != nil {
		return fmt.Errorf("Migration failed: %v", err)
	}

	dbfuncs.SetDB(db)
	return nil
}
