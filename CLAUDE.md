# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Take-home assignment for Ajaia (Full Stack Product Engineer): a lightweight collaborative document editor inspired by Google Docs. Scope: document create/rename/edit, rich-text formatting (bold/italic/underline/headings/lists), file upload/import, sharing (owner + granted access, owned vs shared distinction), persistence, deployment, automated tests, README + architecture note + AI workflow note + SUBMISSION.md. Timebox: 4-6 hours. The full brief is not in the repo — it lives with the user's submission materials.

## Commands

```bash
npm run dev     # dev server (http://localhost:3000), Turbopack
npm run build   # production build
npm run start   # serve production build
npm run lint    # ESLint
```

No test framework is installed yet. When adding tests, record the command here (including how to run a single test).

## Critical: this is NOT stock Next.js

The installed Next.js (16.5.3) may differ from training data — APIs, conventions, and file structure have breaking changes (AGENTS.md, written by `next dev`). **Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`** (app router guides under `app/getting-started/` and `app/guides/`, API reference under `app/api-reference/`). Notable from the scaffold: globally available `PageProps`/`LayoutProps` types, `proxy.ts` replaces `middleware.ts` (see `app/getting-started/proxy.md`), and `cacheComponents` is the config flag for caching/PPR behavior. Heed deprecation notices in those docs. Upgrade reminders printed by the Next.js CLI during dev/build are part of the `experimental.agentUpgrade` workflow — follow them unless the user declines an upgrade.

## Architecture

Fresh `create-next-app` scaffold, App Router only (no Pages Router):

- `src/app/` — routes (`layout.tsx` root layout with Geist fonts, `page.tsx` home). No API routes, data layer, or pages beyond the default yet.
- TypeScript strict, path alias `@/*` → `src/*` (see `tsconfig.json`).
- Tailwind CSS v4 loaded through Turbopack rules in `next.config.ts` (no `postcss.config`; styles in `src/app/globals.css`, theme via `@theme`).
- `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true` — dynamic/uncached data fetching must follow the `cacheComponents` conventions (see `app/getting-started/caching.md` and `revalidating.md`); do not remove these flags without asking.
- ESLint 10 with `eslint-config-next` (`eslint.config.mjs`).

Locked stack decisions (made by the user — do not change without asking):

- Editor: TipTap (M3)
- Database: Postgres on Neon, free tier (M1)
- Auth: seeded user switcher — a dropdown to act as one of 3-4 seeded users, no passwords (M1/M5)
- Deployment: Vercel, needs a GitHub repo (repo not initialized yet)

Still open when relevant: ORM choice (Drizzle vs Prisma), test framework, whether M4 import supports `.docx` or only `.txt`/`.md`, `git init` + GitHub repo creation, deleting the stray `ajaia/` subfolder (contains only `node_modules/next`, likely create-next-app leftover).
