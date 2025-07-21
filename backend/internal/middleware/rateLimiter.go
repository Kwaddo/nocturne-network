package middleware

import (
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"time"

	AUTH "socialnetwork/internal/database/dbFunctions/AUTH"
)

// RateLimiterConfig defines the rate limiting configuration for different route types
type RateLimiterConfig struct {
	RequestsPerMinute int
	BurstSize         int
}

// TokenBucket represents a token bucket rate limiter
type TokenBucket struct {
	tokens         float64
	capacity       float64
	refillRate     float64
	lastRefillTime time.Time
	mu             sync.Mutex
}

// NewTokenBucket creates a new token bucket with the specified capacity and refill rate
func NewTokenBucket(capacity, refillRate float64) *TokenBucket {
	return &TokenBucket{
		tokens:         capacity,
		capacity:       capacity,
		refillRate:     refillRate,
		lastRefillTime: time.Now(),
	}
}

// Take attempts to take a token from the bucket
func (tb *TokenBucket) Take() bool {
	tb.mu.Lock()
	defer tb.mu.Unlock()

	now := time.Now()
	elapsed := now.Sub(tb.lastRefillTime).Seconds()

	// Refill tokens based on elapsed time
	tb.tokens = min(tb.capacity, tb.tokens+elapsed*tb.refillRate)
	tb.lastRefillTime = now

	if tb.tokens >= 1.0 {
		tb.tokens -= 1.0
		return true
	}
	return false
}

// GetRemainingTokens returns the number of remaining tokens (approximate)
func (tb *TokenBucket) GetRemainingTokens() int {
	tb.mu.Lock()
	defer tb.mu.Unlock()
	return int(tb.tokens)
}

// RateLimiter stores rate limiters for different clients
type RateLimiter struct {
	limiters map[string]*TokenBucket
	config   *RateLimitConfig
	mu       sync.RWMutex
}

// NewRateLimiter creates a new rate limiter with configuration
func NewRateLimiter(config *RateLimitConfig) *RateLimiter {
	if config == nil {
		config = DefaultRateLimitConfig()
	}

	rl := &RateLimiter{
		limiters: make(map[string]*TokenBucket),
		config:   config,
	}
	return rl
}

// getClientKey generates a unique key for each client
func (rl *RateLimiter) getClientKey(r *http.Request) string {
	// Use IP address as the primary identifier
	clientIP := r.RemoteAddr
	if forwardedFor := r.Header.Get("X-Forwarded-For"); forwardedFor != "" {
		clientIP = forwardedFor
	}

	// Try to get user ID from session for authenticated users
	userID, _, err := AUTH.GetUserFromSession(r)
	if err == nil && userID != 0 {
		return fmt.Sprintf("%s:%d", clientIP, userID)
	}

	return clientIP
}

// getRouteType determines the type of route for rate limiting
func (rl *RateLimiter) getRouteType(path string) string {
	switch {
	case contains(path, "/api/auth/"):
		return "auth"
	case contains(path, "/api/post/"):
		return "post"
	case contains(path, "/api/group/"):
		return "group"
	case contains(path, "/api/chat/"):
		return "chat"
	case contains(path, "/api/notifications/"):
		return "notification"
	case contains(path, "/api/connections/"):
		return "connection"
	case contains(path, "/uploads/"):
		return "upload"
	case contains(path, "/ws"):
		return "websocket"
	default:
		return "default"
	}
}

// contains checks if a string contains a substring
func contains(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || (len(s) > len(substr) && s[:len(substr)] == substr))
}

// getOrCreateLimiter gets an existing limiter or creates a new one for a client
func (rl *RateLimiter) getOrCreateLimiter(clientKey, routeType string) *TokenBucket {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	key := fmt.Sprintf("%s:%s", clientKey, routeType)

	if limiter, exists := rl.limiters[key]; exists {
		return limiter
	}

	routeConfig := rl.config.GetConfigForRoute(routeType)
	refillRate := float64(routeConfig.RequestsPerMinute) / 60.0 // Convert to tokens per second
	limiter := NewTokenBucket(float64(routeConfig.BurstSize), refillRate)
	rl.limiters[key] = limiter

	return limiter
}

// cleanupOldLimiters removes old limiters to prevent memory leaks
func (rl *RateLimiter) cleanupOldLimiters() {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	// This is a simple cleanup - in production you might want more sophisticated cleanup
	// For now, we'll just keep all limiters in memory
	// You could implement a TTL-based cleanup here
}

// RateLimitMiddleware creates a middleware that applies rate limiting
func RateLimitMiddleware() func(http.Handler) http.Handler {
	config := DefaultRateLimitConfig()
	rateLimiter := NewRateLimiter(config)

	// Start cleanup goroutine
	go func() {
		ticker := time.NewTicker(5 * time.Minute)
		defer ticker.Stop()
		for range ticker.C {
			rateLimiter.cleanupOldLimiters()
		}
	}()

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			// Check if rate limiting is enabled
			if !config.Enabled {
				next.ServeHTTP(w, r)
				return
			}

			clientKey := rateLimiter.getClientKey(r)
			routeType := rateLimiter.getRouteType(r.URL.Path)

			limiter := rateLimiter.getOrCreateLimiter(clientKey, routeType)

			if !limiter.Take() {
				// Rate limit exceeded
				routeConfig := config.GetConfigForRoute(routeType)
				w.Header().Set("Content-Type", "application/json")
				w.Header().Set("X-RateLimit-Limit", fmt.Sprintf("%d", routeConfig.RequestsPerMinute))
				w.Header().Set("X-RateLimit-Remaining", "0")
				w.Header().Set("X-RateLimit-Reset", fmt.Sprintf("%d", time.Now().Add(time.Minute).Unix()))
				w.WriteHeader(http.StatusTooManyRequests)

				errorResponse := map[string]string{
					"error":       "Rate limit exceeded. Please try again later.",
					"retry_after": "60",
				}
				json.NewEncoder(w).Encode(errorResponse)
				return
			}

			// Add rate limit headers
			routeConfig := config.GetConfigForRoute(routeType)
			w.Header().Set("X-RateLimit-Limit", fmt.Sprintf("%d", routeConfig.RequestsPerMinute))
			w.Header().Set("X-RateLimit-Remaining", fmt.Sprintf("%d", limiter.GetRemainingTokens()))
			w.Header().Set("X-RateLimit-Reset", fmt.Sprintf("%d", time.Now().Add(time.Minute).Unix()))

			next.ServeHTTP(w, r)
		})
	}
}

// min returns the minimum of two float64 values
func min(a, b float64) float64 {
	if a < b {
		return a
	}
	return b
}
