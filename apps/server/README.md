# Threadly Server

NestJS backend for Threadly.

## Setup

Run from the repository root:

```bash
pnpm install
```

Copy `.env.example` to `.env`

## Development

```bash
cd apps/server
pnpm dev
```

Run: `http://localhost:4000`

```text
Authorization: Bearer <firebase-id-token>
```

## Production

```bash
cd apps/server
pnpm build
pnpm start:prod
```

### Docker

Build from the repository root so Docker can access the workspace lockfile and
shared packages:s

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

## NestJS CLI Generate Commands

```bash
# Resource — Module + Controller + Service + DTO + Entity
pnpm exec nest g resource <name> --no-spec

# Module
pnpm exec nest g module <name>

# Controller
pnpm exec nest g controller <name> --no-spec

# Service
pnpm exec nest g service <name> --no-spec

# Guard
pnpm exec nest g guard <name> --no-spec

# Middleware
pnpm exec nest g middleware <name> --no-spec

# Interceptor
pnpm exec nest g interceptor <name> --no-spec

# Pipe
pnpm exec nest g pipe <name> --no-spec

# Decorator
pnpm exec nest g decorator <name> --no-spec

# Exception Filter
pnpm exec nest g filter <name> --no-spec

# Gateway — WebSocket
pnpm exec nest g gateway <name> --no-spec

# Provider
pnpm exec nest g provider <name> --no-spec

# Class
pnpm exec nest g class <name> --no-spec

# Interface
pnpm exec nest g interface <name>

# Show all available generators
pnpm exec nest g --help
```

> `--no-spec` prevents NestJS CLI from generating `.spec.ts` test files.

