# Ajaia Docs

A lightweight collaborative document editor inspired by Google Docs, built for the Ajaia Full Stack Product Engineer take-home. Create, rename, and edit rich-text documents with autosave, share them with other users as viewers or editors, and see owned vs. shared documents at a glance.

**Live demo:** <!-- TODO: paste Vercel URL after deploy --> _pending deployment_

**Reviewer accounts** (no passwords — pick a user from the header dropdown):

| Name | Email |
| --- | --- |
| Alex Rivera | `alex@ajaia.test` |
| Sam Chen | `sam@ajaia.test` |
| Jordan Blake | `jordan@ajaia.test` |
| Casey Morgan | `casey@ajaia.test` |

## Quick start

Prerequisites: **Node.js 24.15+** (required by the test toolchain) and a free [Neon](https://neon.tech) Postgres database.

```bash
npm install                 # also runs `prisma generate` + applies a committed Windows test-runner patch
cp .env.example .env        # then paste your Neon POOLED connection string as DATABASE_URL
npx prisma migrate dev      # create tables
npx prisma db seed          # insert the 4 demo users
npm run dev                 # http://localhost:3000
```

`.env` holds one variable: `DATABASE_URL` — use the **pooled** connection string from your Neon dashboard (host contains `-pooler`). `.env.example` shows the shape and is the only env file committed.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) at http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest suite (16 tests) |
| `npx vitest run <path>` | Run a single test file |
| `npx prisma migrate dev` | Apply schema migrations |
| `npx prisma db seed` | Seed the demo users (`prisma/seed.ts`) |

## Features

- **Documents**: create, rename (inline, Enter/blur), delete (owner-only), list split into *Owned* and *Shared with me*
- **Rich text editing** (TipTap v3): bold, italic, underline, H1–H3, bulleted and numbered lists, undo/redo, placeholder; content autosaves about a second after you stop typing and survives reloads
- **Sharing**: owners grant VIEWER or EDITOR access to any seeded user and revoke it; viewers get a read-only editor with no rename/delete; editors can edit and rename but cannot delete; strangers get a 404 — all enforced server-side
- **Simulated users**: the header dropdown switches between seeded users (the brief allows simulated users; there are no passwords)

**Not included** (deliberate scope cuts — see ARCHITECTURE.md): file import (.txt/.md), real authentication, real-time collaboration, version history.

## Testing

Vitest covers the parts where bugs would be costliest: the access-control role matrix (`src/lib/permissions.test.ts` — owner / editor share / viewer share / stranger / signed-out), the owned-vs-shared list partition (`src/lib/partition.test.ts`), and title validation (`src/lib/validate.test.ts`).

> Windows note: a committed `patches/vitest+4.1.12.patch` (applied automatically by `postinstall`) fixes a drive-letter-case bug in the test runner's module resolution. Do not remove it.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for stack decisions, the data model, access-control design, and the tradeoff analysis. The AI collaboration log for this project is [AI_LOG.md](AI_LOG.md), summarized in [AI_WORKFLOW.md](AI_WORKFLOW.md).
