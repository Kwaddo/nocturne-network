package main

import (
	"log"
	"socialnetwork/internal/database"
	"socialnetwork/internal/database/dbFunctions/AUTH"
	"socialnetwork/internal/database/dbFunctions/GROUP"
	serve "socialnetwork/internal/server"
)

func main() {
	if err := database.InitDB(); err != nil {
		log.Fatal(err)
	}

	defer func() {
		if err := database.DB.Close(); err != nil {
			log.Printf("DB close error: %v", err)
		}
	}()

	go AUTH.CleanupExpiredSessions()
	go GROUP.CleanupExpiredGroupEvents()
	serve.RoutesHandler() // Will block until killed
}
