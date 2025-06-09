package main

import serve "socialnetwork/internal/server"

func main() {
	serve.InitServer()

	serve.RoutesHandler()
}
