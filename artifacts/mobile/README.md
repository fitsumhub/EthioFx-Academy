# FX Academy Pro — Mobile (Expo / React Native)

This package (`artifacts/mobile`) is the **Expo + React Native** client for FX Academy Pro, built with **expo-router** and **React Query**.

## Contents

- [Quick start](#quick-start)
- [Configuration (env vars)](#configuration-env-vars)
- [How the app is structured](#how-the-app-is-structured)
- [Routing & navigation](#routing--navigation)
- [Authentication](#authentication)
- [State & persistence](#state--persistence)
- [API / data refresh](#api--data-refresh)
- [Troubleshooting](#troubleshooting)

## Quick start

From the repo root:

```bash
pnpm install
pnpm --filter @workspace/mobile dev:local
```

Or run from inside `artifacts/mobile`:

```bash
pnpm install
pnpm dev:local
```

### Useful scripts

From `artifacts/mobile/package.json`:

- **Dev (local)**: `pnpm dev:local` (runs `expo start`)
- **Dev (local, port 8083)**: `pnpm dev:local:8083`
- **Dev (tunnel)**: `pnpm dev:tunnel`
- **Typecheck**: `pnpm typecheck`
- **Build/serve (artifact packaging)**: `pnpm build`, `pnpm serve` (used for the replit artifact flow)

## Configuration (env vars)

The mobile app needs to know where the API server lives.

- **`EXPO_PUBLIC_API_BASE_URL`** (optional): Base URL for the API, **without a trailing slash**.
  - Example: `http://192.168.1.10:8787`
  - If not set, the app infers a host based on Expo’s packager host and falls back to:
    - Android emulator: `http://10.0.2.2:8787`
    - iOS simulator / web / others: `http://localhost:8787`

The logic lives in `constants/api-origin.ts` (`getApiOrigin()`).

## How the app is structured

High-level:

- **`app/`**: expo-router routes (tabs + stack screens)
- **`components/`**: reusable UI + screens (notably `LoginScreen.tsx`)
- **`contexts/`**: global state providers (`AppContext`, `DrawerContext`)
- **`lib/`**: auth client, secure token storage, biometric auth, library helpers
- **`constants/`**: static data, colors, API origin, sandbox/demo login

App bootstrap happens in `app/_layout.tsx`:

- Loads fonts, holds splash screen until ready
- Wraps the app in:
  - `QueryClientProvider` (React Query)
  - `GestureHandlerRootView`, `KeyboardProvider`, `SafeAreaProvider`
  - `AppProvider` (global state)
  - `DrawerProvider`
- **Gates navigation on authentication**:
  - If `state.isAuthenticated` is false → renders `components/LoginScreen`
  - Otherwise → renders the main stack navigator

## Routing & navigation

The app uses expo-router:

- **Tabs**: `app/(tabs)/_layout.tsx`
  - `app/(tabs)/index.tsx` (Home)
  - `app/(tabs)/learn.tsx`
  - `app/(tabs)/library.tsx`
  - `app/(tabs)/video.tsx`
  - `app/(tabs)/profile.tsx`
- **Stack screens** are registered in `app/_layout.tsx`:
  - `module/[id]`, `lesson/[id]`, `quiz/[id]`
  - `signals`, `certificates`, `premium`, `settings`, `payment`
  - `library/pdf/[id]`

## Authentication

### Flow (what happens)

1. `app/_layout.tsx` renders `LoginScreen` while `AppContext.state.isAuthenticated === false`.
2. `LoginScreen` supports:
   - **Sign in** (`POST /api/auth/login`)
   - **Sign up** (`POST /api/auth/register`)
3. On success it calls `AppContext.login(user, token)`:
   - Persists the JWT to **SecureStore on native** (`expo-secure-store`) or AsyncStorage on web.
   - Updates in-memory auth state so the router switches to the main app.

### Biometric “quick unlock”

`LoginScreen` optionally allows a “quick unlock” button if:

- biometric hardware exists,
- user has enrolled biometrics on device,
- user opted-in (stored as a boolean flag),
- and a **non-expired JWT** exists in secure storage.

Implementation:

- Token storage: `lib/secure-token-store.ts`
- Biometric probe + auth prompt: `lib/biometric-auth.ts`

### Error handling and rate limiting

`lib/auth-client.ts` normalizes auth outcomes into:

- `{ ok: true, token, user }`, or
- `{ ok: false, code, message, retryAfterSec? }`

It treats HTTP `429` as **rate-limited** and reads `Retry-After` if present.

## State & persistence

Global state lives in `contexts/AppContext.tsx` and includes:

- progress (xp, streak, completed lessons/quizzes/exams)
- bookmarks/downloads
- premium state + payment requests
- referrals & withdrawals
- content fetched from the API (modules/library/videos/signals)
- auth fields: `user`, `isAuthenticated`, `authToken`

Persistence model:

- **Most state** is stored in AsyncStorage under `fxacademypro:userstate:v1`.
- **JWT token is never stored in that blob**:
  - It is stored separately via `lib/secure-token-store.ts`.
  - On boot, `AppProvider` loads the AsyncStorage blob + secure token, then decides whether the token is usable (non-expired).

## API / data refresh

The app periodically refreshes “CMS-like” content from:

- `GET ${getApiOrigin()}/api/public/data`

This runs after hydration and then every ~60 seconds (see `AppContext.refreshContent`).

## Troubleshooting

### The app can’t reach the API server

- Set `EXPO_PUBLIC_API_BASE_URL` to a reachable host (same LAN as your phone running Expo Go).
  - Example: `EXPO_PUBLIC_API_BASE_URL=http://192.168.1.10:8787`
- Ensure the API server is running on port `8787` (default in `constants/api-origin.ts`).

### Android emulator can’t hit `localhost`

Use the default Android emulator host mapping:

- `http://10.0.2.2:8787`

Or set `EXPO_PUBLIC_API_BASE_URL` explicitly.

### Biometric quick unlock doesn’t show up

The quick unlock button only appears when:

- biometric is supported & enrolled, and
- the user previously opted-in, and
- a non-expired JWT exists in secure storage.

Logging out clears auth and also disables the biometric flag.
