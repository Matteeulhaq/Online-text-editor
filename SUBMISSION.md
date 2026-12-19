# Submission contents

Exactly what is included in this submission and where to find it.

## Deliverables map

| Brief requirement | Where |
| --- | --- |
| Source code | This repository (`ajaia-docs`, private) — also included in the Drive folder as a zip |
| README with local setup | [README.md](README.md) |
| Architecture note | [ARCHITECTURE.md](ARCHITECTURE.md) |
| AI workflow note | [AI_WORKFLOW.md](AI_WORKFLOW.md) (day-by-day ledger: [AI_LOG.md](AI_LOG.md)) |
| This file | [SUBMISSION.md](SUBMISSION.md) |
| Live deployment | [https://ajaia-wheat.vercel.app](https://ajaia-wheat.vercel.app) |
| Walkthrough video | [walkthrough-video-url.txt](walkthrough-video-url.txt) (script: [VIDEO_SCRIPT.md](VIDEO_SCRIPT.md)) |
| Reviewer credentials | [README.md § Reviewer accounts](README.md#reviewer-accounts) — no passwords; the header dropdown switches users |

## What works end-to-end

- Create, rename (inline), and delete (owner-only) documents
- Rich-text editing: bold, italic, underline, H1–H3, bulleted/numbered lists, undo/redo, with ~1s debounced autosave that survives hard reloads
- Sharing: owner grants VIEWER or EDITOR to any seeded user, changes roles, revokes; owned vs. shared lists with role badges; server-side enforcement (strangers get 404, viewers read-only, editors cannot delete)
- User simulation: header dropdown switches between 4 seeded users (explicitly allowed by the brief)
- 16 automated tests (permission matrix, list partitioning, title validation); lint + production build clean

## What is incomplete (and why)

- **File import (.txt/.md)** — scoped and planned (TipTap has first-party markdown support) but cut when the module order moved sharing ahead of it inside the timebox; sharing is the deeper graded requirement. This is the first thing I would build with more time (2–4h estimate including .docx via mammoth).

## What I would build next with 2–4 more hours

1. File import (.txt/.md/.docx) as above
2. Export to Markdown/PDF
3. Version history (per-save snapshots; the save path already normalizes input)
4. Real authentication (swap one function; everything else is already user-id based)

## Running locally

See [README.md § Quick start](README.md#quick-start) — four commands plus one env var.
