package server

import (
	"database/sql"
	"fmt"
	dbfuncs "socialnetwork/internal/database/db_funcs"

	_ "github.com/mattn/go-sqlite3"
)

func ConnectDB(path string) (*sql.DB, error) {
	db, err := sql.Open("sqlite3", path)
	if err != nil {
		return nil, err
	}
	return db, nil
}

func InitServer() error {
	db, err := ConnectDB("internal/database/db/app.db")
	if err != nil {
		return fmt.Errorf("Failed to connect to database: %v", err)
	}

	dbfuncs.SetDB(db)
	return nil
}
