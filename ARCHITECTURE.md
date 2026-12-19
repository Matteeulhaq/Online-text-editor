# Architecture note

Ajaia Docs — lightweight collaborative document editor (take-home, 4–6 hour timebox).

## The slice I chose

A working document lifecycle: **create → edit rich text → autosave → reopen → share (viewer/editor) → revoke**, with the owned/shared distinction visible everywhere. I prioritized depth on editing quality and sharing enforcement over breadth: no real-time collaboration, no comments/suggestions, no version history, no real authentication, and file import deferred. Each cut is a scope decision, not an omission — reasoning below.

## Stack decisions

| Choice | Why | What I rejected |
| --- | --- | --- |
| Next.js 16 (App Router, `cacheComponents`, PPR) | The scaffold's starting point; static shells with streamed dynamic content keep the document list fast | Removing the flags to avoid their constraints |
| TipTap v3 (StarterKit + Placeholder) | Best doc-editor feel per hour: headless, React-first, all required marks/nodes in the kit, first-party markdown for a future import feature | Quill (less modern feel), Lexical (ramp-up risk), hand-rolled `contenteditable` (bug risk) |
| Prisma **7.10.1** + `@prisma/adapter-pg` | Stable schema.prisma workflow, typed client; the Rust-free client needs a driver adapter | **Prisma 8** (what `npm i prisma` serves): an RC of a contract-first rewrite — too risky for a graded timebox. SQLite: breaks on serverless filesystems |
| Neon Postgres (free tier) | Serverless-compatible, free for reviewers, pooled connections | Supabase (would outsource auth/storage logic the brief wants to see) |
| Seeded user switcher (cookie = user id) | The brief explicitly allows simulated users; makes sharing demos trivial; zero auth code to maintain | Password login (1–1.5h for no grading weight), Auth.js (heaviest option, redundant here) |
| Vitest 4 + Testing Library | Official Next.js guide pairing; pure-function tests cover the riskiest logic | Node:test (no ecosystem), Jest (slower config) |
| Vercel + GitHub | Easiest reviewer-accessible deploy; auto-redeploys on push | Always-on hosts (cold starts for reviewers) |

## Data model (Prisma → Neon Postgres)

- **User** — seeded demo identities (`email` unique)
- **Document** — `title`, `content Json?` (TipTap JSON — lossless for the save/reload flow), `ownerId`, `createdAt/updatedAt`
- **DocumentShare** — `(documentId, userId)` unique, `role ShareRole (VIEWER | EDITOR)`, cascade deletes on both sides

Postgres stores JSON as `jsonb`, which normalizes key order — the code never compares stored content by string equality.

## Access control

One pure function, `resolveAccess({ userId, docOwnerId, shares })` → `{ isOwner, canView, canEdit }` (owner ⇒ full; EDITOR share ⇒ edit; VIEWER share ⇒ view; otherwise denied). Every server-side mutation funnels through `requireAccess(documentId, userId, "edit" | "own")`:

- content + rename: `edit` (owner or EDITOR share)
- delete + share management: `own` (owner only)

The UI derives all gating from the same `access` object the server computed — read-only editor for viewers, hidden controls — but the server never trusts it. The matrix is fully unit-tested.

## Two framework findings worth reading

1. **Vitest broken on Windows (drive-letter case).** vite-node evaluates modules under lowercase `file:///c:/...` ids while natively imported externals resolve as `file:///C:/...`. Node treats those as distinct modules, so `@vitest/runner` loaded twice and `describe` lost the runner state ("Cannot read properties of undefined (reading 'config')"). Fix: lowercase the drive letter of external import URLs in vitest's module evaluator, shipped as a committed `patches/vitest+4.1.12.patch` (patch-package, applied on `npm install`).
2. **Flight serializes parts of Server Action payloads as temporary references in dev.** Passing TipTap JSON directly to a save action made Next encode heading `attrs` as `$T`; the server received a function-typed proxy that Prisma could not read ("Cannot access toStringTag on the server"). Fix: the client sends `JSON.stringify(content)`; the data layer parses and shape-validates. A string cannot carry proxy state, which makes the whole failure class impossible.

Both are documented day-of in AI_LOG.md.

## Known tradeoffs

- The auth cookie is unsigned by design — it identifies a seeded demo user, and there is no security claim to make. Real auth would replace one function (`getCurrentUser`).
- Dev and prod share one Neon database (single free project) — acceptable for a take-home; staging separation would be the first production change.
- `crypto.getRandomValues` prerender warnings appear in dev logs from Prisma's client init. Pages return 200 and builds pass; noted rather than fixed to protect the timebox.

## With 2–4 more hours

1. File import (.txt/.md via `@tiptap/markdown`, already decided and scoped; .docx via mammoth) — upload to a Server Action, convert to TipTap JSON, create the document.
2. Export to Markdown/PDF from the editor.
3. Document version history (store per-save snapshots; the string-payload save path already normalizes input).
4. Real authentication (swap `getCurrentUser` internals; everything else is user-id based).
