package middleware

import (
	"os"
	"strconv"
)

// RateLimitConfig holds all rate limiting configuration
type RateLimitConfig struct {
	// Global settings
	Enabled bool

	// Route-specific configurations
	AuthConfig         RouteConfig
	PostConfig         RouteConfig
	GroupConfig        RouteConfig
	ChatConfig         RouteConfig
	NotificationConfig RouteConfig
	ConnectionConfig   RouteConfig
	UploadConfig       RouteConfig
	WebSocketConfig    RouteConfig
	DefaultConfig      RouteConfig
}

// RouteConfig defines rate limiting for a specific route type
type RouteConfig struct {
	RequestsPerMinute int
	BurstSize         int
}

// DefaultRateLimitConfig returns the default rate limiting configuration
func DefaultRateLimitConfig() *RateLimitConfig {
	return &RateLimitConfig{
		Enabled: true,
		AuthConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_AUTH_PER_MINUTE", 10),
			BurstSize:         getEnvInt("RATE_LIMIT_AUTH_BURST", 5),
		},
		PostConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_POST_PER_MINUTE", 30),
			BurstSize:         getEnvInt("RATE_LIMIT_POST_BURST", 10),
		},
		GroupConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_GROUP_PER_MINUTE", 60),
			BurstSize:         getEnvInt("RATE_LIMIT_GROUP_BURST", 15),
		},
		ChatConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_CHAT_PER_MINUTE", 120),
			BurstSize:         getEnvInt("RATE_LIMIT_CHAT_BURST", 30),
		},
		NotificationConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_NOTIFICATION_PER_MINUTE", 60),
			BurstSize:         getEnvInt("RATE_LIMIT_NOTIFICATION_BURST", 15),
		},
		ConnectionConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_CONNECTION_PER_MINUTE", 30),
			BurstSize:         getEnvInt("RATE_LIMIT_CONNECTION_BURST", 10),
		},
		UploadConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_UPLOAD_PER_MINUTE", 20),
			BurstSize:         getEnvInt("RATE_LIMIT_UPLOAD_BURST", 5),
		},
		WebSocketConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_WEBSOCKET_PER_MINUTE", 300),
			BurstSize:         getEnvInt("RATE_LIMIT_WEBSOCKET_BURST", 50),
		},
		DefaultConfig: RouteConfig{
			RequestsPerMinute: getEnvInt("RATE_LIMIT_DEFAULT_PER_MINUTE", 60),
			BurstSize:         getEnvInt("RATE_LIMIT_DEFAULT_BURST", 15),
		},
	}
}

// getEnvInt gets an environment variable as an integer with a default fallback
func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intValue, err := strconv.Atoi(value); err == nil {
			return intValue
		}
	}
	return defaultValue
}

// GetConfigForRoute returns the appropriate configuration for a given route type
func (c *RateLimitConfig) GetConfigForRoute(routeType string) RouteConfig {
	switch routeType {
	case "auth":
		return c.AuthConfig
	case "post":
		return c.PostConfig
	case "group":
		return c.GroupConfig
	case "chat":
		return c.ChatConfig
	case "notification":
		return c.NotificationConfig
	case "connection":
		return c.ConnectionConfig
	case "upload":
		return c.UploadConfig
	case "websocket":
		return c.WebSocketConfig
	default:
		return c.DefaultConfig
	}
}
