package main

import (
	"log"
	dbfuncs "socialnetwork/internal/database/db_funcs"
	serve "socialnetwork/internal/server"
)

func main() {
	if err := serve.InitServer(); err != nil {
		log.Fatal(err)
	}

	defer func() {
		if err := dbfuncs.DB.Close(); err != nil {
			log.Printf("DB close error: %v", err)
		}
	}()
	
	go dbfuncs.CleanupExpiredSessions()

	serve.RoutesHandler() // Will block until killed

}
