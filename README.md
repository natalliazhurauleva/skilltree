# SkillTree

Learning roadmaps you can explore as interactive skill trees.

> Work in progress.

## Local setup

You need Node.js 26, pnpm 12 and Docker.

```bash
cp .env.example .env
pnpm install
docker compose up -d --wait
pnpm db:deploy
pnpm db:seed
pnpm dev
```

The web app runs at http://localhost:5180 and the API at http://localhost:3000/api. The API
documentation is at http://localhost:3000/api/docs.

`pnpm db:deploy` applies the migrations and `pnpm db:seed` adds the roadmap templates. Both are safe
to run again.

## Tests

```bash
pnpm test
```

The API tests need the database from Docker Compose. They use a separate `skilltree_test` database,
which is created automatically.

## Changing the database

Edit `apps/api/prisma/schema.prisma`, then create and apply a migration:

```bash
pnpm db:migrate
```
