# Threadly

Threadly is a pnpm/Turborepo monorepo containing the mobile application, backend server, database package, and shared configuration packages.

## Requirements

* Node.js 20 or newer
* pnpm 9
* Corepack enabled

```sh
corepack enable
```

## Workspace layout

```text
apps/
  app/                    Expo / React Native application
  server/                 NestJS backend

packages/
  db/                     Prisma database package
  typescript-config/      Shared TypeScript configurations
```

Each workspace contains its own README with setup and usage instructions.

## Install dependencies

Install all dependencies from the repository root:

```sh
pnpm install
```

## Development

Run commands from the workspace you are working on.

### Mobile app

```sh
cd apps/app
```

See:

```text
apps/app/README.md
```

for Expo development, platform commands, and EAS builds.

### Backend server

```sh
cd apps/server
```

See:

```text
apps/server/README.md
```

for local development, environment variables, build, and deployment instructions.

### Database

```sh
cd packages/db
```

See:

```text
packages/db/README.md
```

for Prisma generate, migrations, database push, deploy, and Studio commands.

## Root commands

The repository root is mainly used for workspace-wide commands:

```sh
pnpm install
pnpm dev
pnpm lint
pnpm check-types
pnpm build
pnpm format
```

Turborepo runs the corresponding task in each workspace that defines it.

## Git hooks

Husky is configured at the repository root and runs the configured checks before commits.
