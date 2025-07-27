FROM golang:1.24-alpine AS builder

WORKDIR /app

# Copy go mod and sum files
COPY go.mod go.sum ./
RUN go mod download

# Copy the rest of the backend source code
COPY . .

# Enable CGO for go-sqlite3
ENV CGO_ENABLED=1

# Install build dependencies for CGO and SQLite
RUN apk add --no-cache gcc musl-dev sqlite-dev

# Build the backend binary
RUN go build -o server ./cmd/.

# Run migrations on container start, then start the server
CMD cd internal/database/db && go run . --direction=up && cd ../../../ && ./server