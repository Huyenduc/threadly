---
name: coding-conventions
description: >-
  Coding rules for the Threadly monorepo (Expo app + NestJS server). Use this skill
  whenever writing, editing, or refactoring code in apps/app or apps/server, especially
  when building UI screens/components, so that existing base components, hooks and utils
  are reused and the code stays simple with no unnecessary code.
---

# Coding Conventions – Threadly

## 0. Plan first for hard or high-impact tasks

If a task is complex or has wide impact (touches many files, shared/base components, DB schema, API contracts, auth, or data flow), do NOT write code right away:
- Present a short plan first: what will change, which files, the approach, and the risks/impact.
- Explain the reasoning briefly and wait for the user to confirm before implementing.

Simple, local changes can be implemented directly.

## 1. Always reuse what already exists

Before writing new code, you MUST check whether the project already has it:

| Need | Look in |
| :-- | :-- |
| UI components (Button, Input, Avatar, Checkbox, MenuItem, Skeleton, Spacer, Separator, ThemedText, ActionSheet, IconButton, MediaPicker...) | `apps/app/src/components/` |
| Hooks (theme, auth, debounce...) | `apps/app/src/hooks/` |
| Utility functions | `apps/app/src/utils/` |
| Colors, query keys, constants | `apps/app/src/constants/` |
| axios, react-query, mmkv, secure store | `apps/app/src/libs/` |
| Server: existing modules/services (auth, users, posts, storage, media-uploads, prisma...) | `apps/server/src/` |

Quick lookup: list the folders above and grep by name/purpose before coding.

Rules:
- A suitable base component exists → **use it**, passing props/variants instead of rewriting raw `Pressable`/`Text`/`TextInput`.
- A base component is close but missing one feature → propose adding a prop to the base component (ask the user first if the change affects many places).
- **No suitable base component → STOP and ask the user** whether to create a new base component (state its name, planned props, and location in `src/components/`). Never create one on your own.
- Get colors from `useTheme()` (`@/hooks/useTheme`); never hardcode color values.
- Use the `@/` import alias (maps to `apps/app/src/`).

## 2. Keep code optimized, safe, and simple

- Write efficient code: avoid unnecessary re-renders, repeated computations, redundant API calls, and N+1 queries.
- Write safe code: validate input, handle errors and null/undefined cases, never expose secrets or trust client data on the server.
- Do not over-engineer: choose the simplest solution that is both efficient and safe.
- Prefer straightforward, readable code over "clever" code.
- Use clear, descriptive names; avoid cryptic abbreviations.
- Keep functions/components short, each doing one thing. Logic repeated 2+ times → extract into a shared hook/util/component.
- Avoid deep nesting; use early returns.

### Comments

- Only comment when the code is not self-explanatory (the "why", non-obvious logic, workarounds).
- Keep comments short and concise, focused on the code; no long explanations or restating what the code obviously does.

## 3. No unnecessary code

- Write only what the requirement needs. Do not add features, props, or parameters "for later".
- Do not leave dead code, `console.log`, unused imports, or redundant comments.
- Do not create abstractions/wrappers for something used in only one place.
- Do not add a new library if the project already has an equivalent; ask first if one is really needed.

## 4. Verify before finishing

Run in the workspace you changed (`apps/app` or `apps/server`):

```sh
pnpm check-types
pnpm check-lint
```

Fix all errors before reporting completion. In the report, list which components/hooks were reused.
