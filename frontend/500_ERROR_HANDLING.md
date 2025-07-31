# 500 Error Handling Implementation

This document describes how 500 errors from the backend are handled in the frontend application.

## Overview

The application now includes a comprehensive error handling system that:
1. Automatically detects 500 errors from backend API calls
2. Shows a dedicated 500 error page when server errors occur
3. Prevents direct URL access to the 500 error page
4. Provides a way to clear the error state and return to normal operation

## Components

### ErrorContext (`frontend/src/contexts/ErrorContext.tsx`)
- Manages global error state
- Provides `setServerError()` to trigger 500 error handling
- Provides `clearServerError()` to reset error state
- Automatically navigates to `/500` route when server error is set

### useApiErrorHandler Hook (`frontend/src/hooks/useApiErrorHandler.ts`)
- Custom hook that detects 500 status codes in API responses
- Automatically triggers the error context when 500 errors are detected
- Can be used in any component that makes API calls

### Updated AppRoutes (`frontend/src/components/AppRoutes.tsx`)
- The `/500` route now only renders the error page when `isServerError` is true
- Direct URL access to `/500` redirects to home page
- Prevents users from manually accessing the 500 error page

### Updated ErrorPage (`frontend/src/pages/Error.tsx`)
- Includes logic to clear server error state when user clicks "Go Home"
- Maintains existing functionality for 404 and other error types

## Usage

### Automatic Detection
500 errors are automatically detected in the following places:
- **AuthProvider** (login, register, logout, session validation)
- **GroupsProvider** (all group operations)
- **NotificationProvider** (mark all as seen)
- **useProfile** hook (profile updates, user search)
- **usePosts** hook (post creation, deletion, likes)
- **useGroupEvents** hook (event creation, deletion, reactions)
- **useConnection** hook (follow requests, connections)
- **useGroupPosts** hook (group post operations)
- **NotificationContainer** component
- **CommentList** component (comment reactions)
- Any other component that uses the `useApiErrorHandler` hook

### Manual Triggering
To manually trigger a 500 error (for testing):
```tsx
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

const { handleApiError } = useApiErrorHandler();

// Simulate a 500 error
const mockError = {
  status: 500,
  body: { code: 500, message: "Internal Server Error" }
};
handleApiError(mockError);
```

### Clearing Error State
The error state is automatically cleared when:
- User clicks "Go Home" on the 500 error page
- User navigates away from the error page

## Integration

The error handling system is integrated into the app through:
1. `ErrorProvider` wraps the entire application in `App.tsx`
2. All API error handlers now use `handleApiError()` to detect 500 errors
3. The routing system prevents direct access to error pages

## Testing

To test the 500 error handling, you can temporarily add error simulation code to any component:

```tsx
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

const { handleApiError } = useApiErrorHandler();

// Simulate a 500 error
const mockError = {
  status: 500,
  body: { code: 500, message: "Internal Server Error" }
};
handleApiError(mockError);
```

## Error Flow

1. Backend returns 500 status code
2. Frontend API call catches the error
3. `handleApiError()` detects 500 status
4. `setServerError(true)` is called
5. User is automatically navigated to `/500` route
6. Error page is displayed with server error message
7. User can click "Go Home" to clear error and return to normal operation 