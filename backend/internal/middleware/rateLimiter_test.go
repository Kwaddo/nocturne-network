package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestTokenBucket(t *testing.T) {
	// Test basic token bucket functionality
	bucket := NewTokenBucket(5, 1) // 5 tokens capacity, 1 token per second refill rate

	// Should be able to take 5 tokens initially
	for i := 0; i < 5; i++ {
		if !bucket.Take() {
			t.Errorf("Expected to be able to take token %d", i+1)
		}
	}

	// Should not be able to take more tokens
	if bucket.Take() {
		t.Error("Expected to not be able to take more tokens")
	}

	// Wait for tokens to refill
	time.Sleep(2 * time.Second)

	// Should be able to take tokens again (up to capacity)
	if !bucket.Take() {
		t.Error("Expected to be able to take token after refill")
	}
}

func TestRateLimiterConfig(t *testing.T) {
	config := DefaultRateLimitConfig()

	// Test route configuration retrieval
	authConfig := config.GetConfigForRoute("auth")
	if authConfig.RequestsPerMinute != 10 {
		t.Errorf("Expected auth requests per minute to be 10, got %d", authConfig.RequestsPerMinute)
	}

	postConfig := config.GetConfigForRoute("post")
	if postConfig.RequestsPerMinute != 30 {
		t.Errorf("Expected post requests per minute to be 30, got %d", postConfig.RequestsPerMinute)
	}

	// Test default configuration
	defaultConfig := config.GetConfigForRoute("unknown")
	if defaultConfig.RequestsPerMinute != 60 {
		t.Errorf("Expected default requests per minute to be 60, got %d", defaultConfig.RequestsPerMinute)
	}
}

func TestRateLimitMiddleware(t *testing.T) {
	// Create a test handler
	testHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("success"))
	})

	// Create rate limit middleware
	middleware := RateLimitMiddleware()
	handler := middleware(testHandler)

	// Create test request
	req := httptest.NewRequest("GET", "/api/auth/login", nil)
	req.RemoteAddr = "127.0.0.1:12345"

	// Test successful request
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, req)

	if recorder.Code != http.StatusOK {
		t.Errorf("Expected status 200, got %d", recorder.Code)
	}

	// Check rate limit headers
	if recorder.Header().Get("X-RateLimit-Limit") == "" {
		t.Error("Expected X-RateLimit-Limit header to be present")
	}
	if recorder.Header().Get("X-RateLimit-Remaining") == "" {
		t.Error("Expected X-RateLimit-Remaining header to be present")
	}
}

func TestRateLimitExceeded(t *testing.T) {
	// Create a test handler
	testHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("success"))
	})

	// Create rate limit middleware with very low limits for testing
	config := &RateLimitConfig{
		Enabled: true,
		AuthConfig: RouteConfig{
			RequestsPerMinute: 1, // Only 1 request per minute
			BurstSize:         1,
		},
	}

	rateLimiter := NewRateLimiter(config)
	middleware := func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if !config.Enabled {
				next.ServeHTTP(w, r)
				return
			}

			clientKey := rateLimiter.getClientKey(r)
			routeType := rateLimiter.getRouteType(r.URL.Path)

			limiter := rateLimiter.getOrCreateLimiter(clientKey, routeType)

			if !limiter.Take() {
				w.Header().Set("Content-Type", "application/json")
				w.WriteHeader(http.StatusTooManyRequests)
				w.Write([]byte(`{"error": "Rate limit exceeded"}`))
				return
			}

			next.ServeHTTP(w, r)
		})
	}

	handler := middleware(testHandler)

	// Create test request
	req := httptest.NewRequest("GET", "/api/auth/login", nil)
	req.RemoteAddr = "127.0.0.1:12345"

	// First request should succeed
	recorder := httptest.NewRecorder()
	handler.ServeHTTP(recorder, req)

	if recorder.Code != http.StatusOK {
		t.Errorf("Expected first request to succeed with status 200, got %d", recorder.Code)
	}

	// Second request should be rate limited
	recorder2 := httptest.NewRecorder()
	handler.ServeHTTP(recorder2, req)

	if recorder2.Code != http.StatusTooManyRequests {
		t.Errorf("Expected second request to be rate limited with status 429, got %d", recorder2.Code)
	}
}

func TestRouteTypeClassification(t *testing.T) {
	rateLimiter := NewRateLimiter(nil)

	testCases := []struct {
		path     string
		expected string
	}{
		{"/api/auth/login", "auth"},
		{"/api/post/create", "post"},
		{"/api/group/create", "group"},
		{"/api/chat/messages", "chat"},
		{"/api/notifications/get", "notification"},
		{"/api/connections/follow", "connection"},
		{"/uploads/image.jpg", "upload"},
		{"/ws", "websocket"},
		{"/api/unknown/endpoint", "default"},
	}

	for _, tc := range testCases {
		result := rateLimiter.getRouteType(tc.path)
		if result != tc.expected {
			t.Errorf("For path %s, expected route type %s, got %s", tc.path, tc.expected, result)
		}
	}
}

func TestUserIdentification(t *testing.T) {
	rateLimiter := NewRateLimiter(nil)

	// Test IP-based identification
	req := httptest.NewRequest("GET", "/api/auth/login", nil)
	req.RemoteAddr = "192.168.1.1:12345"

	clientKey := rateLimiter.getClientKey(req)
	if clientKey != "192.168.1.1:12345" {
		t.Errorf("Expected client key to be IP address, got %s", clientKey)
	}

	// Test user ID from cookie
	req2 := httptest.NewRequest("GET", "/api/auth/login", nil)
	req2.RemoteAddr = "192.168.1.1:12345"
	req2.AddCookie(&http.Cookie{Name: "user_id", Value: "user123"})

	clientKey2 := rateLimiter.getClientKey(req2)
	expected := "192.168.1.1:12345:user123"
	if clientKey2 != expected {
		t.Errorf("Expected client key to include user ID, got %s", clientKey2)
	}
}
