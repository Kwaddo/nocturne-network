package database

import (
	"database/sql"
	"fmt"

	_ "github.com/mattn/go-sqlite3"
)

var DB *sql.DB

func SetDB(db *sql.DB) {
	DB = db
}

func ConnectDB(path string) (*sql.DB, error) {
	db, err := sql.Open("sqlite3", path)
	if err != nil {
		return nil, err
	}
	return db, nil
}

func InitDB() error {
	db, err := ConnectDB("internal/database/db/app.db")
	if err != nil {
		return fmt.Errorf("failed to connect to database: %v", err)
	}
	SetDB(db)
	return nil
}
