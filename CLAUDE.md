# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Take-home assignment for Ajaia (Full Stack Product Engineer): a lightweight collaborative document editor inspired by Google Docs. Scope: document create/rename/edit, rich-text formatting (bold/italic/underline/headings/lists), file upload/import, sharing (owner + granted access, owned vs shared distinction), persistence, deployment, automated tests, README + architecture note + AI workflow note + SUBMISSION.md. Timebox: 4-6 hours. The full brief is not in the repo — it lives with the user's submission materials.

## Commands

```bash
npm run dev                        # dev server (http://localhost:3000), Turbopack
npm run build                      # production build (fails on cacheComponents violations)
npm run start                      # serve production build
npm run lint                       # ESLint
npm test                           # vitest run (all tests)
npx vitest run <path>              # run a single test file
npx prisma migrate dev             # apply schema migrations (needs DATABASE_URL in .env)
npx prisma db seed                 # seed the 4 demo users (prisma/seed.ts via tsx)
npx prisma generate                # regenerate client into src/generated/prisma (also runs on postinstall)
npx patch-package                  # reapply the committed vitest fix (also runs on postinstall)
```

`DATABASE_URL` lives in `.env` (gitignored; `.env.example` is the committed placeholder). It must be a **pooled** Neon connection string. `src/generated/prisma` is gitignored output of `prisma generate`.

## Critical: this is NOT stock Next.js

The installed Next.js (16.5.3) may differ from training data — APIs, conventions, and file structure have breaking changes (AGENTS.md, written by `next dev`). **Before writing any Next.js code, read the relevant guide in `node_modules/next/dist/docs/`** (app router guides under `app/getting-started/` and `app/guides/`, API reference under `app/api-reference/`). Notable from the scaffold: globally available `PageProps`/`LayoutProps` types, `proxy.ts` replaces `middleware.ts` (see `app/getting-started/proxy.md`), and `cacheComponents` is the config flag for caching/PPR behavior. Heed deprecation notices in those docs. Upgrade reminders printed by the Next.js CLI during dev/build are part of the `experimental.agentUpgrade` workflow — follow them unless the user declines an upgrade.

## Architecture

Fresh `create-next-app` scaffold, App Router only (no Pages Router):

- `src/app/` — routes. `layout.tsx` (root layout: Geist fonts + `AppHeader`), `page.tsx` (**documents list**: "Owned" + "Shared with me" sections; a bare redirect() page fails cacheComponents' `instant` prerender validation, hence no redirect), `documents/[id]/page.tsx` (detail: editable title, delete, TipTap editor, owner-only share panel), `actions/user.ts`, `actions/documents.ts`, `actions/shares.ts` (Server Actions)
- `src/lib/` — `prisma.ts` (client singleton), `session.ts` (simulated auth), `documents.ts` (data access; `requireAccess(level: "edit" | "own")` — delete is owner-only, rename/content are `canEdit`), `shares.ts` (share/unshare + listing, `ShareError` for guard failures), `permissions.ts` (`resolveAccess` — owner/EDITOR/VIEWER matrix, pure + tested), `partition.ts` (`partitionAccessible` — owned/shared split, pure + tested; kept server-only-free so tests can import it), `validate.ts` (+ test)
- `src/components/` — `app-header.tsx`, `user-switcher.tsx`, `new-document-button.tsx`, `document-title.tsx`, `delete-document-button.tsx`, `document-editor.tsx` (TipTap v3: StarterKit + Placeholder, JSON autosave via Server Action, `immediatelyRender: false`), `share-panel.tsx` (owner-only collaborator management)
- Document content: TipTap JSON in `Document.content` (Json column); Postgres jsonb normalizes key order — never compare stored content with `JSON.stringify` equality. Content crosses the action boundary as a STRING (parsed server-side): Next 16 dev's Flight encoder emits parts of it as temporary client references otherwise (see AI_LOG)
- Document content: TipTap JSON in `Document.content` (Json column); Postgres jsonb normalizes key order — never compare stored content with `JSON.stringify` equality
- Access pattern for request-derived data (cookies AND `params`) with cacheComponents: pass the promise/value down and `await` it inside a `<Suspense>` boundary component — top-level awaits in page/layout bodies fail the prerender validation
- `prisma/` — `schema.prisma` (User, Document, DocumentShare, ShareRole enum), `migrations/`, `seed.ts`
- TypeScript strict, path alias `@/*` → `src/*` (see `tsconfig.json`)
- Tailwind CSS v4 loaded through Turbopack rules in `next.config.ts` (no `postcss.config`; styles in `src/app/globals.css`, theme via `@theme`)
- `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true` — dynamic/uncached data fetching must follow the `cacheComponents` conventions (see `app/getting-started/caching.md` and `revalidating.md`); cookies and other request reads must sit inside `<Suspense>` boundaries; do not remove these flags without asking
- ESLint 10 with `eslint-config-next` (`eslint.config.mjs`)

Locked stack decisions (made by the user — do not change without asking):

- Editor: TipTap (M3)
- Database: Postgres on Neon, free tier (M1) — connected, migrated, seeded
- ORM: Prisma 7.10.1 stable (user chose Prisma; 8.0.0-RC contract-first rewrite was rejected as too risky). Client is Rust-free → `@prisma/adapter-pg` driver adapter required; instantiate via the singleton in `src/lib/prisma.ts`. Prisma 7 config lives in `prisma.config.ts` (no `.env` auto-loading — `dotenv/config` imported there); migrations in `prisma/migrations`
- Auth: seeded user switcher — cookie `ajaia_uid` + dropdown (no passwords). Session helpers in `src/lib/session.ts` (`getCurrentUser` = `use cache: private`, fallback to first seeded user); switching is Server Action `src/app/actions/user.ts`; cookie reads must sit inside `<Suspense>` boundaries
- Testing: Vitest 4.1.12 + vite 7 + jsdom. **`patches/vitest+4.1.12.patch` is load-bearing** — without it, vitest's module evaluator imports externals under uppercase drive-letter URLs while vite-node evaluates under lowercase, splitting `@vitest/runner` into two Node instances so `describe` loses runner state (fails as "Cannot read properties of undefined (reading 'config')"). Applied via postinstall (`patch-package`). Do not remove
- Deployment: Vercel, needs a GitHub repo (repo not created yet)

Still open when relevant: whether M4 import supports `.docx` or only `.txt`/`.md`, GitHub repo creation (M6).
