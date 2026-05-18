# EthioFx Academy (FX Academy Pro)

Monorepo for the **EthioFx Academy** learning platform: a **pnpm** workspace with shared TypeScript libraries, an **Express** API backed by **PostgreSQL**, and an **Expo / React Native** mobile app (**expo-router**, **TanStack Query**).

## Prerequisites

- **Node.js** (LTS recommended)
- **[pnpm](https://pnpm.io/)** — install globally, or use `npm run bootstrap` from the repo root to install a pinned version

## Quick start

Install all workspace dependencies:

```bash
pnpm install
```

If pnpm is not installed:

```bash
npm run bootstrap
```

### Run the API (`artifacts/api-server`)

Set **`DATABASE_URL`** for PostgreSQL (see Prisma datasource in `artifacts/api-server/prisma/schema.prisma`).

```bash
cd artifacts/api-server
pnpm dev
```

For database tooling (from the same package):

- `pnpm prisma:migrate:dev` — apply migrations in development  
- `pnpm prisma:studio` — open Prisma Studio  

Production-style run after build:

```bash
pnpm build
pnpm start
```

### Run the mobile app (`artifacts/mobile`)

Connect the app to your API host (LAN IP for a physical device, or defaults for simulators).

```bash
pnpm --filter @workspace/mobile dev:local
```

Or from `artifacts/mobile`:

```bash
pnpm dev:local
```

Optional **`EXPO_PUBLIC_API_BASE_URL`** — API base URL with **no trailing slash** (see `artifacts/mobile/README.md` for details).

## Repository layout

| Path | Purpose |
|------|---------|
| `artifacts/api-server` | Express API · Zod validation · logging · PostgreSQL via Prisma |
| `artifacts/mobile` | Expo (SDK 54) client · expo-router · React Query |
| `lib/api-spec` | API specification (shared contract) |
| `lib/api-zod` | Zod schemas / types consumed by the API |
| `lib/api-client-react` | Generated + hand-written React Query client for the mobile app |
| `lib/db` | Drizzle-focused DB utilities shared in the workspace |
| `scripts` | Repo automation (TypeScript via `tsx`) |

For mobile-only topics (routing, auth, troubleshooting), see **`artifacts/mobile/README.md`**.

## Scripts (root)

| Command | Description |
|---------|-------------|
| `pnpm format` | Format with Prettier |
| `pnpm format:check` | Check formatting |
| `pnpm lint` | ESLint |
| `pnpm lint:fix` | ESLint with fixes |
| `pnpm typecheck` | TypeScript project refs + artifact packages |
| `pnpm build` | Typecheck then run `build` in packages that define it |

## Tooling notes

- **TypeScript** uses project references across `lib/` and artifacts; run `pnpm typecheck` before opening a PR.
- **pnpm** enforces a **minimum package release age** in `pnpm-workspace.yaml` for supply-chain safety; prefer not to disable it.
- Sensitive / generated paths (e.g. local user store) are listed in **`.gitignore`**.

## License

MIT — see `package.json` at the workspace root.
