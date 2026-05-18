# Mobile State & Persistence (AppContext)

Global app state is managed by `contexts/AppContext.tsx`.

## What lives in state

The `UserState` includes (high level):

- **Progress**: XP, streak, last active date, completed lessons, passed quizzes/exams
- **User preferences**: language, notifications
- **Premium / payments**: premium state, payment requests, premium activation metadata
- **Referrals**: referral code, referred-by code, earnings, withdrawal requests
- **Local features**: bookmarks, downloads, earned badges
- **Signals**: a signal feed (defaulted to static constants if empty)
- **Auth**: `isAuthenticated`, `user`, `authToken`
- **Content**: `modules`, `library`, `videos` fetched from the API (acts like a lightweight CMS)

## Persistence model

Two storage layers are used:

1. **AsyncStorage blob** (`fxacademypro:userstate:v1`)
   - stores almost all fields
   - intentionally **excludes** the JWT
2. **Secure token store**
   - stores the JWT separately using `lib/secure-token-store.ts`

On boot, `AppProvider`:

- reads both layers
- merges the AsyncStorage state on top of defaults (with some normalization)
- checks the stored token’s expiry (`exp` claim)
- clears expired tokens automatically

## Content refresh

`AppContext` periodically fetches:

- `GET ${getApiOrigin()}/api/public/data`

It runs once after hydration and then every ~60 seconds.

If the request fails, the app keeps the previous content and logs to console.

## Derived values

`AppContext` exposes useful derived metrics:

- `totalLessons` and `completedLessonCount` (computed against the current language track)
- `level` (computed from XP via `levelFromXp`)

## Logout semantics

On logout:

- the secure token is cleared
- auth fields in state are reset
- biometric opt-in is disabled (prevents cross-user unlock on shared devices)
