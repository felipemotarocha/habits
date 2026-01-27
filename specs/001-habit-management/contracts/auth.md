# Auth Contracts

**Feature**: 001-habit-management
**Pattern**: Better Auth built-in API routes + auth client

## Route Handler

**Path**: `app/api/auth/[...all]/route.ts`
**Method**: Catch-all (GET, POST)
**Handler**: `toNextJsHandler(auth)` from `better-auth/next-js`

Better Auth handles all auth endpoints internally:
- `POST /api/auth/sign-up/email` — Register with email/password
- `POST /api/auth/sign-in/email` — Login with email/password
- `POST /api/auth/sign-out` — Logout / invalidate session
- `GET /api/auth/get-session` — Get current session

## Client-Side API

**File**: `lib/auth-client.ts`

### `authClient.signUp.email()`

Signs up a new user.

```typescript
interface SignUpInput {
  email: string;    // Valid email format
  password: string; // Min 8 characters
  name: string;     // User display name
}

interface SignUpOutput {
  user: { id: string; email: string; name: string };
  session: { id: string; token: string };
}

// Error cases:
// - Email already in use
// - Invalid email format
// - Password too short
```

### `authClient.signIn.email()`

Authenticates an existing user.

```typescript
interface SignInInput {
  email: string;
  password: string;
}

interface SignInOutput {
  user: { id: string; email: string; name: string };
  session: { id: string; token: string };
}

// Error cases:
// - Invalid credentials (generic error, no field-specific hint)
```

### `authClient.signOut()`

Invalidates the current session.

```typescript
// No input required
// Clears session cookie
// Redirect to login page handled by client
```

### `authClient.useSession()`

React hook for session state.

```typescript
interface UseSessionReturn {
  data: {
    user: { id: string; email: string; name: string };
    session: { id: string; token: string };
  } | null;
  isPending: boolean;
  error: Error | null;
}
```

## Server-Side Session Access

**File**: `lib/auth.ts`

```typescript
// Used in protectedActionClient middleware
const session = await auth.api.getSession({
  headers: await headers(),
});
// Returns: { user: { id, email, name }, session: { id, token } } | null
```
