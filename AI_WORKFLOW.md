# AI workflow note

How AI was used on this take-home, per the brief: what sped things up, what was changed or rejected, and how output was verified.

## Tools

**Claude Code** (agent mode) drove the whole build — module planning, implementation, debugging, tests, and this documentation — with the repository's local Next.js docs (`node_modules/next/dist/docs/`) treated as the API source of truth. Every architectural decision was made by me via prompted option sets; AI marked recommendations but did not decide stack questions unilaterally.

## Where AI materially sped things up

- **Non-stock framework, handled safely.** The installed Next.js 16 differs from public training data (breaking changes flagged by an in-repo AGENTS.md). The agent read the vendored docs before each module (Vitest guide, cacheComponents auth patterns, Server Actions), which surfaced the `PageProps` conventions, the cookies-inside-Suspense requirement, and the `instant` prerender validation that a naive `redirect("/")` page would have tripped.
- **Debugging the two framework bugs** (see ARCHITECTURE.md): isolated-instrumentation probes, a headless TipTap repro, and a raw `encodeReply`/`decodeReply` round-trip in Node turned a vague console error into a precise root cause in minutes instead of hours of guesswork.
- **Test-first structure**: the access-control role matrix was designed as a pure function precisely so it could be exhaustively unit-tested — 16 tests covering the riskiest logic (permissions, list partition, validation).
- **Consistent decision record**: AI_LOG.md was maintained per module and became the raw material for this note and the architecture note.

## What was changed or rejected

- **Prisma 8** — `npm i prisma` serves an 8.0.0-RC of a contract-first rewrite (no `schema.prisma`). AI surfaced the mismatch, laid out the options, and I chose **Prisma 7 stable**; the RC-era artifacts (config, skills, postinstall hook) were removed.
- **Effect-based prop syncing** in the rename component — flagged by the project's own lint rules as an anti-pattern and removed in favor of the simpler invariant (only owners could rename at that stage).
- **"TipTap is the bug" hypothesis** during the heading-save failures — disproven by the headless repro; the real cause was Flight serialization (documented in AI_LOG).
- **SQLite and Supabase** — rejected during stack selection for serverless-filesystem and outsourced-logic reasons respectively.

## How correctness and reliability were verified

- **16 Vitest tests** covering the permission matrix, list partitioning, and title validation; lint and production builds gated every module (the build catches `cacheComponents` violations statically).
- **Server-side probes via curl** verified cookie-driven identity, 404s for strangers, and owned/shared rendering without needing a browser.
- **Headless repro scripts** (TipTap editor, Flight codecs) verified client-side behavior deterministically, then were deleted.
- **Human browser passes** after every module for the parts automation cannot reach (Server Action clicks, editor typing) — this remains the honest boundary of what AI verified end-to-end.
- **AI_LOG.md** records each decision with date, driver (user vs AI), rationale, and verification method — the audit trail behind both this note and ARCHITECTURE.md.
