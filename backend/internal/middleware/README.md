# Rate Limiting Middleware

This directory contains the rate limiting middleware for the social network backend. The rate limiter implements a token bucket algorithm with configurable limits for different types of routes.

## Features

- **Token Bucket Algorithm**: Implements a fair and efficient rate limiting mechanism
- **Route-Specific Limits**: Different rate limits for different types of endpoints
- **User-Specific Rate Limiting**: Rate limits can be applied per user (when authenticated)
- **IP-Based Rate Limiting**: Fallback to IP-based rate limiting for unauthenticated requests
- **Configurable via Environment Variables**: Easy to configure without code changes
- **Rate Limit Headers**: Provides standard rate limit headers in responses
- **Memory Management**: Includes cleanup mechanisms to prevent memory leaks

## Configuration

The rate limiter can be configured using environment variables. All configuration values are optional and have sensible defaults.

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `RATE_LIMIT_AUTH_PER_MINUTE` | 10 | Requests per minute for authentication endpoints |
| `RATE_LIMIT_AUTH_BURST` | 5 | Burst size for authentication endpoints |
| `RATE_LIMIT_POST_PER_MINUTE` | 30 | Requests per minute for post endpoints |
| `RATE_LIMIT_POST_BURST` | 10 | Burst size for post endpoints |
| `RATE_LIMIT_GROUP_PER_MINUTE` | 60 | Requests per minute for group endpoints |
| `RATE_LIMIT_GROUP_BURST` | 15 | Burst size for group endpoints |
| `RATE_LIMIT_CHAT_PER_MINUTE` | 120 | Requests per minute for chat endpoints |
| `RATE_LIMIT_CHAT_BURST` | 30 | Burst size for chat endpoints |
| `RATE_LIMIT_NOTIFICATION_PER_MINUTE` | 60 | Requests per minute for notification endpoints |
| `RATE_LIMIT_NOTIFICATION_BURST` | 15 | Burst size for notification endpoints |
| `RATE_LIMIT_CONNECTION_PER_MINUTE` | 30 | Requests per minute for connection endpoints |
| `RATE_LIMIT_CONNECTION_BURST` | 10 | Burst size for connection endpoints |
| `RATE_LIMIT_UPLOAD_PER_MINUTE` | 20 | Requests per minute for upload endpoints |
| `RATE_LIMIT_UPLOAD_BURST` | 5 | Burst size for upload endpoints |
| `RATE_LIMIT_WEBSOCKET_PER_MINUTE` | 300 | Requests per minute for websocket endpoints |
| `RATE_LIMIT_WEBSOCKET_BURST` | 50 | Burst size for websocket endpoints |
| `RATE_LIMIT_DEFAULT_PER_MINUTE` | 60 | Requests per minute for default endpoints |
| `RATE_LIMIT_DEFAULT_BURST` | 15 | Burst size for default endpoints |

### Example Configuration

```bash
# Set stricter limits for authentication
export RATE_LIMIT_AUTH_PER_MINUTE=5
export RATE_LIMIT_AUTH_BURST=2

# Allow more chat activity
export RATE_LIMIT_CHAT_PER_MINUTE=200
export RATE_LIMIT_CHAT_BURST=50

# Limit uploads more strictly
export RATE_LIMIT_UPLOAD_PER_MINUTE=10
export RATE_LIMIT_UPLOAD_BURST=3
```

## Route Classification

The rate limiter automatically classifies routes based on their URL patterns:

- **Auth Routes**: `/api/auth/*` - Login, register, logout, etc.
- **Post Routes**: `/api/post/*` - Create, read, update, delete posts
- **Group Routes**: `/api/group/*` - Group management, posts, messages, events
- **Chat Routes**: `/api/chat/*` - Direct messaging
- **Notification Routes**: `/api/notifications/*` - Notification management
- **Connection Routes**: `/api/connections/*` - Following, followers
- **Upload Routes**: `/uploads/*` - File uploads
- **WebSocket Routes**: `/ws` - Real-time communication
- **Default Routes**: All other routes

## Response Headers

When rate limiting is active, the following headers are added to responses:

- `X-RateLimit-Limit`: The maximum number of requests allowed per minute
- `X-RateLimit-Remaining`: The number of requests remaining in the current window
- `X-RateLimit-Reset`: The timestamp when the rate limit will reset

## Rate Limit Exceeded Response

When a rate limit is exceeded, the server returns:

- **Status Code**: `429 Too Many Requests`
- **Content-Type**: `application/json`
- **Response Body**:
  ```json
  {
    "error": "Rate limit exceeded. Please try again later.",
    "retry_after": "60"
  }
  ```

## User Identification

The rate limiter identifies users by extracting the user ID from the session using the `GetUserFromSession` helper function. If the user is authenticated (i.e., a valid session is present), rate limiting is applied per user. If the user is not authenticated, rate limiting falls back to using the client IP address.

**Note:** Previous methods using cookies, Authorization headers, or custom headers for user identification are no longer used. All user identification is now session-based.

## Implementation Details

### Token Bucket Algorithm

The rate limiter uses a token bucket algorithm where:
- Each request consumes one token
- Tokens are refilled at a constant rate
- A burst size allows for temporary spikes in traffic
- The bucket has a maximum capacity (burst size)

### Memory Management

- Rate limiters are stored in memory per client and route type
- A cleanup goroutine runs every 5 minutes to prevent memory leaks
- In production, consider using Redis or another external store for distributed deployments

### Thread Safety

All rate limiter operations are thread-safe using mutexes to handle concurrent requests.

## Usage

The rate limiting middleware is automatically applied to all routes in the `RoutesHandler()` function. The middleware is applied before CORS middleware to ensure rate limiting happens early in the request pipeline.

```go
// Apply middlewares in order: Rate Limiting -> CORS
handler := mid.RateLimitMiddleware()(mid.CorsMiddleware(mux))
```

## Monitoring and Debugging

To monitor rate limiting:

1. Check the response headers for rate limit information
2. Monitor 429 status codes in your logs
3. Consider adding metrics for rate limit hits
4. Use the cleanup mechanism to prevent memory issues

## Production Considerations

For production deployments:

1. **Distributed Rate Limiting**: Consider using Redis for shared rate limiting across multiple server instances
2. **Monitoring**: Add metrics and alerts for rate limit violations
3. **Whitelisting**: Implement IP whitelisting for trusted clients
4. **Dynamic Configuration**: Consider hot-reloading configuration changes
5. **Graceful Degradation**: Implement fallback mechanisms when rate limiting fails 