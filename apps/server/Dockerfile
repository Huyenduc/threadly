FROM node:20 AS base

RUN corepack enable

WORKDIR /app


FROM base AS builder

COPY . .

RUN pnpm dlx turbo prune @threadly/server --docker


FROM base AS installer

COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml

RUN pnpm install --frozen-lockfile --ignore-scripts

COPY --from=builder /app/out/full/ .

RUN pnpm turbo run build --filter=@threadly/server...


# Install only runtime dependencies from the Turbo-pruned workspace. This keeps
# pnpm's workspace links (including @threadly/db) without build dependencies.
FROM base AS production

COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml

RUN pnpm install --prod --frozen-lockfile --ignore-scripts

# Copy compiled code only; source code and build tooling stay out of the image.
COPY --from=installer /app/apps/server/dist ./apps/server/dist
COPY --from=installer /app/packages/db/dist ./packages/db/dist


FROM node:20-slim AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY --from=production /app .

CMD ["node", "apps/server/dist/main.js"]
