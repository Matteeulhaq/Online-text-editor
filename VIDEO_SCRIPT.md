# Walkthrough video script (~4 minutes)

Record with any screen recorder (Loom works well). Upload as unlisted Loom/YouTube, paste the URL into `walkthrough-video-url.txt`.

## Scene 1 — Intro & stack (0:00–0:30)

Show the home page. Say:

> "This is Ajaia Docs — a lightweight collaborative document editor built for the take-home. Next.js 16 App Router with Partial Prerendering, Postgres on Neon through Prisma 7, TipTap for editing, Vitest for tests, deployed on Vercel. Four seeded users; I'm switching between them with this dropdown — the brief allows simulated auth, and there are no passwords."

Do: click the user dropdown once to show the names.

## Scene 2 — Create, edit, autosave, reload (0:30–1:30)

Do: click **New document** → lands on the doc page → type a title → type a paragraph → select text and apply **bold**, **italic**, **underline** → press **H1** on a new line → add a **bullet list** item → point at the "Saved HH:MM" status → **hard refresh the page** → formatting intact.

Say:

> "Creating a document is one click. The editor is TipTap v3 — bold, italic, underline, headings, both list types, undo/redo. Autosave fires about a second after I stop typing through a Server Action, and — the important part — a hard reload brings everything back, because content is stored as TipTap JSON in Postgres."

## Scene 3 — Sharing (1:30–2:45)

As the owner, scroll to the **Share** panel.

Do: pick **Sam Chen** → role **Viewer** → Share → then switch the header dropdown to Sam → show the document under **"Shared with me"** → open it → point out: read-only editor, no rename, no delete, "Shared by Alex" → switch role to **Editor** back as Alex → as Sam, type a line (it saves) → show there's still no delete button → as Alex, remove Sam from the panel → as Sam, refresh → document gone.

Say:

> "Sharing is the core of the collaboration story. Owners grant viewer or editor access to any seeded user. Sam, as a viewer, sees a read-only editor with no rename or delete. As an editor he can edit and rename but still can't delete — only the owner can destroy a document. All of it is enforced server-side through one tested permission matrix; strangers get a 404."

## Scene 4 — Key decisions & AI usage (2:45–3:30)

Keep the screen on the app (or show the repo briefly). Say:

> "Three decisions worth calling out. Prisma 8 — which npm serves by default — is a release candidate of a contract-first rewrite, so I pinned stable Prisma 7. Simulated auth via a seeded user switcher instead of a login page — the brief allows it and it made sharing demos trivial. And AI was the second pair of hands throughout: it caught that two framework bugs were hiding in the toolchain — a Windows path-casing bug that breaks Vitest, shipped as a committed patch, and a dev-mode serialization quirk in Server Actions, fixed by passing editor JSON as a string. Both are documented in the AI log."

## Scene 5 — Scope honesty & wrap (3:30–4:00)

Do: show SUBMISSION.md's "what is incomplete" section briefly.

Say:

> "Deliberate cuts: no real authentication, no real-time collaboration, no version history, and file import is planned but not built — it's the first thing I'd add with more time. SUBMISSION.md maps every deliverable, the architecture note explains the tradeoffs, and the README gets a reviewer running in four commands. Thanks for watching."
