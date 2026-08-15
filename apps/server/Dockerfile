ARG NODE_VERSION=22
ARG ALPINE_VERSION=3.24

FROM node:${NODE_VERSION}-alpine${ALPINE_VERSION} AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable \
    && corepack prepare pnpm@9.15.9 --activate

WORKDIR /app


FROM base AS builder

COPY . .

RUN pnpm dlx turbo@2.10.8 prune @threadly/server --docker


FROM base AS installer

COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/.npmrc ./.npmrc

RUN pnpm --config.node-linker=isolated install \
    --frozen-lockfile \
    --ignore-scripts

COPY --from=builder /app/out/full/ .

RUN pnpm turbo run build --filter=@threadly/server...

RUN pnpm --config.node-linker=isolated \
    --filter @threadly/server deploy \
    --prod \
    --no-optional \
    --ignore-scripts \
    /app/deploy \
    && cp -R /app/apps/server/dist /app/deploy/dist \
    && find /app/deploy -type f -name '*.map' -delete \
    && find /app/deploy/node_modules/.pnpm -type f \
       -path '*/node_modules/@prisma/client/runtime/query_compiler_*' \
       ! -name 'query_compiler_fast_bg.postgresql.mjs' \
       ! -name 'query_compiler_fast_bg.postgresql.wasm-base64.mjs' \
       -delete \
    && rm -rf /app/deploy/src /app/deploy/scripts


FROM alpine:${ALPINE_VERSION} AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

RUN apk add --no-cache ca-certificates libstdc++ \
    && addgroup -S -g 1001 nodejs \
    && adduser -S -u 1001 -G nodejs nodeapp

COPY --from=base /usr/local/bin/node /usr/local/bin/node

COPY --from=installer --chown=nodeapp:nodejs /app/deploy ./

USER nodeapp

EXPOSE 4000

CMD ["node", "dist/main.js"]
