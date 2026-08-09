# Threadly Server

NestJS backend for Threadly.

## Setup

Run from the repository root:

```bash
pnpm install
```

## Development

```bash
cd apps/server
pnpm dev
```

The server runs at `http://localhost:4000` by default. Set `PORT` to use a different port.

## Production

```bash
cd apps/server
pnpm build
pnpm start:prod
```

## Checks

```bash
cd apps/server
pnpm lint
pnpm format
pnpm check-types
```
