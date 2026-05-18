# Mobile Auth & Session Handling

This doc explains how authentication, session persistence, and biometric “quick unlock” work in the mobile app.

## Entry point / gate

`app/_layout.tsx` gates the app:

- If `useApp().state.isAuthenticated` is **false**, it renders `components/LoginScreen`.
- Otherwise it renders the main stack navigation (the rest of `app/`).

## API calls

Auth requests are implemented in `lib/auth-client.ts`:

- **Sign in**: `POST /api/auth/login` via `signInWithEmail(email, password)`
- **Sign up**: `POST /api/auth/register` via `signUpWithEmail(email, password)`

Both functions:

- normalize `email` into `username` (lowercased + trimmed)
- call `postAuth()` which uses `getApiOrigin()` to build the base URL

### Error model

The client maps failures into a stable shape:

- `{ ok: false, code, message, retryAfterSec? }`

Notable cases:

- **HTTP 429** → `code: "rate_limited"` and `retryAfterSec` derived from `Retry-After` header (or parsed from message)
- **HTTP 401/403** → `code: "invalid_credentials"`
- **HTTP 409** → “username taken” style conflicts for sign-up

## Token storage & boot-time hydration

The JWT is stored outside the general app state blob:

- **Native (iOS/Android)**: `expo-secure-store` (Keychain / Android Keystore)
- **Web**: AsyncStorage (persists to localStorage)

Implementation: `lib/secure-token-store.ts`

On app start, `contexts/AppContext.tsx` hydrates:

1. loads the persisted “user state” blob from AsyncStorage (`fxacademypro:userstate:v1`)
2. loads the secure token via `getAuthToken()`
3. drops the token if expired (simple `exp` claim check)
4. sets `state.authToken` and `state.isAuthenticated`

Important constraints:

- The token is **never written** into the AsyncStorage blob.
- Token presence alone does not imply authentication; the app also expects a `state.user` to exist. (On successful login it sets both.)

## LoginScreen behaviors

`components/LoginScreen.tsx` is both the sign-in and sign-up UI.

Key behaviors:

- **Remember email**: stores the email in AsyncStorage (`fxacademypro:login-email:v1`) when “remember me” is enabled.
- **Rate limit UX**: if the auth client returns a rate limit failure, the screen starts a countdown and disables submit until it expires.
- **Password strength**: sign-up enforces minimum strength using `evaluatePasswordStrength()`.

## Biometric “quick unlock”

Goal: let a signed-in user unlock using Face ID / Touch ID / fingerprint **without retyping** credentials, as long as a valid session token exists.

Pieces:

- Capability probe + auth prompt: `lib/biometric-auth.ts`
- Opt-in flag: AsyncStorage boolean key `fxacademypro:biometric-enabled:v1`
- Token: secure token store (`lib/secure-token-store.ts`)

Quick unlock is shown only when all are true:

- biometric hardware exists
- user enrolled biometrics
- opt-in flag is set
- secure token exists and is non-expired

On logout, the app:

- clears the secure token
- disables biometric opt-in flag (so the next user must opt in again)
