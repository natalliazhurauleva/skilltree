# SkillTree

Learning roadmaps you can explore as interactive skill trees.

> Work in progress.

## Local setup

You need Node.js 26, pnpm 12 and Docker.

```bash
cp .env.example .env
pnpm install
docker compose up -d --wait
pnpm dev
```

The web app runs at http://localhost:5180 and the API at http://localhost:3000/api.
