# Threadly

Threadly is a pnpm/Turborepo monorepo containing the Expo application and shared configuration packages.

## Requirements

- Node.js 20 or newer
- pnpm 9 (`corepack enable`)

## Workspace layout

```text
apps/
  app/                    Expo / React Native application
packages/
  typescript-config/      Shared TypeScript configurations
```

## Getting started

Install dependencies from the repository root:

```sh
pnpm install
```

Start the Expo development server:

```sh
pnpm dev
```

You can also run a platform directly:

```sh
pnpm --filter @threadly/app start:android
pnpm --filter @threadly/app start:ios
pnpm --filter @threadly/app web
```

## Checks

Run all workspace tasks from the repository root:

```sh
pnpm lint
pnpm check-types
pnpm build
```

`pnpm build` exports the Android bundle to `apps/app/dist`. Use `pnpm format` to format source files. Husky runs lint-staged before each commit; staged app files are checked with Biome and TypeScript.

## Expo builds

EAS configuration lives in `apps/app/eas.json`. Run EAS commands from the app workspace, for example:

```sh
pnpm --filter @threadly/app exec eas build --profile preview
```
