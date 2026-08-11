# Threadly Server

NestJS backend for Threadly.

## Setup

Run from the repository root:

```bash
pnpm install
```

Copy `.env.example` to `.env` and configure `DATABASE_URL` plus Firebase
Admin credentials. Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and
`FIREBASE_PRIVATE_KEY` together, or use Application Default Credentials via
`GOOGLE_APPLICATION_CREDENTIALS`.

## Development

```bash
cd apps/server
pnpm dev
```

The server runs at `http://localhost:4000` by default. Set `PORT` to use a different port.

Protected endpoints require a Firebase ID token:

```text
Authorization: Bearer <firebase-id-token>
```

Call `POST /auth/bootstrap` after Firebase sign-in to provision the internal
user, profile, and settings. Use `GET /auth/me` to retrieve the current user.

## Production

```bash
cd apps/server
pnpm build
pnpm start:prod
```

### Docker

Build from the repository root so Docker can access the workspace lockfile and
shared packages:

```bash
docker build -t threadly-server -f apps/server/Dockerfile .
docker run --rm -p 4000:4000 --env-file apps/server/.env threadly-server
```

## Checks

```bash
cd apps/server
pnpm lint
pnpm format
pnpm check-types
```
