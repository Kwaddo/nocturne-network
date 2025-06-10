package db

import (
	"database/sql"
	"fmt"
	"path/filepath"

	_ "github.com/mattn/go-sqlite3"
	migrate "github.com/rubenv/sql-migrate"
)

func ConnectDB(path string) (*sql.DB, error) {
	db, err := sql.Open("sqlite3", path)
	if err != nil {
		return nil, err
	}
	return db, nil
}

func ApplyMigrations(db *sql.DB) error {
	// Get absolute path of the migrations directory from project root
	migrationsPath, err := filepath.Abs("internal/database/db/migrations")
	if err != nil {
		return err
	}

	fmt.Println("📁 Migrations path:", migrationsPath)

	migrations := &migrate.FileMigrationSource{
		Dir: migrationsPath,
	}

	n, err := migrate.Exec(db, "sqlite3", migrations, migrate.Up)
	if err != nil {
		return err
	}

	fmt.Printf("✅ Applied %d migrations!\n", n)
	return nil
}
