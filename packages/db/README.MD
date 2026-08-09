# @threadly/db

Database package for Threadly, powered by Prisma and PostgreSQL.

## Setup

```sh
cd packages/db
```

Create `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
```

## Schema migration

After updating `schema.prisma`:

```sh
pnpm db:format
pnpm db:dev
```

Enter a migration name when prompted. Generated migrations are stored in:

```text
prisma/migrations/
```

## Data migration

For data-only migrations, run:

```sh
pnpm <data-migration-command>
```

## Other commands

```sh
pnpm db:gen      # Generate Prisma Client
pnpm db:dev      # Migrate Prisma
pnpm db:push     # Push schema directly
pnpm db:deploy   # Apply migrations
pnpm db:studio   # Open Prisma Studio
```
