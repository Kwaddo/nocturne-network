package main

import (
	"database/sql"
	"flag"
	"fmt"
	"log"
	"path/filepath"

	_ "github.com/mattn/go-sqlite3"
	migrate "github.com/rubenv/sql-migrate"
)

func ConnectDB(path string) (*sql.DB, error) {
	db, err := sql.Open("sqlite3", path)
	if err != nil {
		return nil, err
	}
	_, err = db.Exec("PRAGMA foreign_keys = ON")
	if err != nil {
		log.Fatal("Failed to enable foreign keys:", err)
	}

	return db, nil
}

func ApplyMigrations(db *sql.DB, direction string) error {
	migrationsPath := "./migrations"
	fmt.Println("📁 Migrations path:", migrationsPath)

	migrations := &migrate.FileMigrationSource{
		Dir: migrationsPath,
	}

	var n int
	var err error

	if direction == "down" {
		n, err = migrate.Exec(db, "sqlite3", migrations, migrate.Down)
	} else {
		n, err = migrate.Exec(db, "sqlite3", migrations, migrate.Up)
	}

	if err != nil {
		return err
	}

	fmt.Printf("✅ Applied %d migrations! Direction: %s\n", n, direction)
	return nil
}

func main() {
	direction := flag.String("direction", "up", "Migration direction (up or down)")
	flag.Parse()

	if *direction != "up" && *direction != "down" {
		log.Fatal("Direction must be either 'up' or 'down'")
	}

	dbPath, err := filepath.Abs("app.db")
	if err != nil {
		log.Fatal("Failed to get database path:", err)
	}

	db, err := ConnectDB(dbPath)
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	defer db.Close()

	err = ApplyMigrations(db, *direction)
	if err != nil {
		log.Fatal("Failed to apply migrations:", err)
	}
}
