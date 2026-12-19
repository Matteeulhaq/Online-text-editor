# AI LOG

Decision and change record for the Ajaia doc-editor take-home. Maintained throughout the project; raw material for the AI workflow note. New entries go on top.

Entry format: **date · decision/change · driven by · rationale · verified how**

---

- **2026-12-19 · Deployed to Vercel at https://ajaia-wheat.vercel.app** · user executed dashboard import (per approved M6 plan), AI verified · GitHub repo `Matteeulhaq/AJAIA` (private, per user decision) pushed through M6; same Neon DB serves prod so seed users were already present · verified live: home renders Owned/Shared sections with all 4 seeded users, owner doc access 200, stranger/nonexistent doc 404 UI, bogus cookie falls back to first user.

- **2026-12-19 · M5 sharing: VIEWER/EDITOR roles only, no owner transfer** · scope cut per approved plan · the schema enum from M1 covers both graded requirements (grant access + visible distinction); owner transfer/comments add surface without adding grade weight · verified: partition tests + full suite green; curl checks pending browser pass.

- **2026-12-19 · Delete tightened to owner-only (editors keep rename/edit)** · AI decision in M5 · an EDITOR share who can delete a document out of from under the owner is surprising behavior; Google-Docs-style editors may rename and edit content but not destroy · verified: `requireAccess(level: "own" | "edit")` in `src/lib/documents.ts`, permission matrix tests still green.

- **2026-12-19 · Known dev-log noise: `crypto.getRandomValues` prerender warning per page load** · AI observation, accepted · Prisma's client generates a random id inside cacheComponents prerender probes; pages return 200 and `npm run build` passes — zero functional impact, so timebox says note-and-move-on rather than restructure client init · verified: build passes, all routes 200.

- **2026-12-19 · Content crosses the Server Action boundary as a JSON string, parsed server-side** · AI fix after user-reported heading save failures · Root cause chain: TipTap produces plain `attrs: {level}` (verified headless, both direct and chain() paths), but Next 16 dev's Flight encoder emits part of the payload — heading attrs — as a `$T` temporary client reference; the server decodes it as a function-typed proxy, `JSON.stringify` silently renders it as `undefined` (hiding it from early probes), and Prisma's serializer touching it throws "Cannot access toStringTag on the server…". Debugging path: in-handler probes with per-read try/catch caught the function-typed attrs; a Node-side `encodeReply`/`decodeReply` round-trip proved the encoder emits plain JSON for the same shape, isolating the bug to Next's dev Flight wiring rather than our code. Fix: `JSON.stringify(editor.getJSON())` on the client; `JSON.parse` + shape validation (`type === "doc"`) in the data layer — a string cannot carry proxies/functions/temp refs, making the whole failure class impossible regardless of the framework bug · verified: lint + 10 tests + build green; user to confirm H1/H2/H3 saves and reload persistence in browser. Framework bug noted as upstream-reportable.

- **2026-12-19 · Lesson: Next dev caches the compiled React runtime under `.next/dev`; patching `node_modules/next/dist/compiled` does not take effect until that cache is rebuilt** · AI debugging lesson · cost several diagnostic round-trips during the investigation above · verified: cache clearing documented; not needed after the final fix.

- **2026-12-19 · TipTap v3 (3.35.3) as installed, not v2 API from memory** · AI discipline, per plan · v3 bundles underline + all required marks/nodes in StarterKit, Placeholder moved to `@tiptap/extensions/placeholder`, React 19 supported — but API details verified from the installed packages' `.d.ts` before writing the component (`useEditorState` for toolbar reactivity, `immediatelyRender: false` for SSR) · verified: lint/build/tests green, editor mounts on the doc page.

- **2026-12-19 · Document content stored as TipTap JSON in the `Document.content` Json column** · per approved plan · lossless round-trip for the graded save/reopen flow, matches the column type set in M1's schema, and gives M4 imports (`.md`/`.txt` → TipTap JSON) a single storage format; Postgres jsonb normalizes key order on write (harmless — TipTap parses JSON) · verified: semantic round-trip via scratch script.

- **2026-12-19 · Autosave: debounced Server Action (1s), no revalidatePath on content saves** · AI decision · revalidating the route mid-typing would re-render the page and fight the editor; the action writes and the status line reports Saving…/Saved/errors; pending save flushed on unmount · verified: data-layer access checks exercised via scratch script (owner saves, non-owner blocked, invalid payload rejected) — live typing needs the user's browser.

- **2026-12-19 · Documents list moved from /documents to /, redirect page deleted** · AI fix · with cacheComponents, a bare `redirect()` page failed the `instant` prerender validation (NEXT_REDIRECT during target render) and logged noise on every `/` hit; making the list the home route removes both the error and a redirect hop; `/documents/[id]` URLs unchanged · verified: build passes, `/` returns 200, dev log clean after restart.

- **2026-12-19 · M2 scope cut: no content editing until M3** · AI proposal, user approved via module plan · document pages ship title CRUD + placeholder body; TipTap + content save/reopen is M3, so the graded "save and reopen" flow is covered once rather than twice with a throwaway textarea · verified: build + lint + 10 tests pass; owner/non-owner rendering verified via curl.

- **2026-12-19 · Permission logic extracted to pure `resolveAccess()` in M2, ahead of M5** · AI proposal · lets the meaningful automated test (role matrix: owner/editor-share/viewer-share/stranger/no-user) exist now; M5 plugs real share rows into the same call sites without rewrites · verified: 7 permissions tests green.

- **2026-12-19 · SSL mode pinned to `sslmode=verify-full` in connection strings** · user reported the pg warning; AI fixed · pg-connection-string currently treats require/prefer/verify-ca as verify-full but weakens them in pg v9 — pinning the strongest mode explicitly keeps today's behavior and silences the warning · verified: fresh dev server shows no warning; DB reachable.

- **2026-12-19 · cacheComponents: `await params` pushed inside `<Suspense>` on /documents/[id]** · AI fix during M2 · the build's prerender validation rejects request-derived reads at the page top level (same rule as cookies); passing the params promise into the boundary component keeps the static shell · verified: production build passes with PPR shell on all routes.

- **2026-12-19 · M1 user switcher implemented per cacheComponents auth guide** · AI implementation following in-repo Next.js docs · cookie `ajaia_uid` (httpOnly, 1y) holds a seeded user id; `getCurrentUser()` uses `use cache: private` and falls back to the first seeded user when no/forged cookie, so there is no login page to build; `listUsers()` cached with `use cache`; Server Action `switchUser` validates the id against the DB before setting the cookie and revalidates the layout; cookie reads live inside `<Suspense>` boundaries (build error otherwise with cacheComponents) · verified: `/` redirects to `/documents`; build passes with PPR; curl shows correct selected user for no-cookie, jordan-cookie, and bogus-cookie cases; actual dropdown click needs manual browser check.

- **2026-12-19 · Files/scripts touching the DB run ad-hoc via `npx tsx` from the project root** · AI practice · one-off verification scripts must live inside the project (temp dir can't resolve node_modules) and are deleted after use · verified: seed + ad-hoc user query executed this way.

- **2026-12-19 · Vitest 4.1.12 + vite 7 pinned, with a committed patch-package fix for a Windows drive-letter-case bug** · AI diagnosis, mechanical fix · `npm i vitest` serves 5.1.2, but BOTH vitest 4 and 5 failed identically here: vite-node evaluates modules under lowercase `file:///c:/...` ids while natively imported externals resolve under `file:///C:/...`; Node treats those as distinct modules, so `@vitest/runner` loaded twice and `describe` lost the runner state set by `collectTests`. Root-caused via temporary in-package logging. Fix: lowercase the drive letter of external import URLs in `vitest/dist/module-evaluator.js` (`runExternalModule`), committed as `patches/vitest+4.1.12.patch` applied via postinstall · verified: `npm test` 3/3 passing, single-test command verified.

- **2026-12-19 · Prisma 8 RC rejected; pinned Prisma 7.10.1 stable** · user decision (AI surfaced the choice) · `npm i prisma` serves an 8.0.0-RC of a contract-first rewrite (no schema.prisma; new `@prisma/orm-*` packages, migration model, config format). Too risky for a graded 4–6h build. Prisma 7 kept the planned schema.prisma workflow; client is Rust-free so it requires the `@prisma/adapter-pg` driver adapter (chosen over `@prisma/adapter-neon` for simplicity; works over Neon's pooled connection locally and on Vercel) · verified: migrate dev + db seed succeeded against Neon, 4 users in DB.

- **2026-12-19 · DATABASE_URL handled via .env (gitignored) after real credentials briefly landed in .env.example** · AI correction · .env.example is committed by design and must never hold secrets; placeholder restored, real pooled connection string lives only in .env · verified: .env ignored by git (`git status` clean of secrets).

- **2026-12-19 · Deleted stray `ajaia/` subfolder** · user decision · contained only a leftover `node_modules/next` from an interrupted create-next-app run · verified: directory listing after deletion.

- **2026-12-19 · Test framework: Vitest** · user decision · official Next.js guide (`app/guides/testing/vitest.md`) documents first-class support incl. this Next version's breaking changes; Node v24.15.0 locally meets Vitest 5's minimum · verified at M1 setup (tests pass).

- **2026-12-19 · ORM: Prisma** · user decision · mature migrations + typed client; pairs with Neon Postgres · verified at M1 setup (migrate + seed succeed).

- **2026-12-19 · Database: Postgres on Neon (free tier)** · user decision (accepted AI recommendation) · serverless-compatible so it works on Vercel; free for reviewers; SQLite rejected because Vercel's filesystem is ephemeral · verified at M1 (connection + migration).

- **2026-12-19 · Auth simulation: seeded user switcher (no passwords)** · user decision (accepted AI recommendation) · brief explicitly allows simulated users; fastest path; makes sharing demos trivial; cookie holds seeded user id, unsigned — no security claim, documented in architecture note · verified: switch persists across refresh.

- **2026-12-19 · Editor: TipTap** · user decision (accepted AI recommendation) · best doc-editor feel per hour in the 4–6h timebox; MIT core; stores HTML/JSON · verified in M3.

- **2026-12-19 · Deployment: Vercel** · user decision (accepted AI recommendation) · easiest free path for Next.js; requires GitHub repo (created at deploy time, M6) and serverless-compatible DB (Neon) · verified in M6.

- **2026-12-19 · Module split M1–M6 with build order M1→M2→M3→M5→M4→M6** · AI proposal, user approved · sharing before upload: it is the deeper graded requirement; upload has simpler fallback · verified: per-module review gates (user approves each module before next).

- **2026-12-19 · Stack scaffold: Next.js 16.5.3 (App Router, cacheComponents, Turbopack, Tailwind 4, TS)** · pre-existing scaffold (create-next-app) · given starting point · verified: initial commit of pristine scaffold before any changes.
