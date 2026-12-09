# Medix Phase 1 plan (v2, with approved adjustments)

Stack: React + TypeScript + Vite PWA, TipTap editor, Dexie (local-first), MiniSearch (local search), Supabase (Auth, Postgres, Storage), GitHub Pages + Actions.

## Build order (each step reported as completed / incomplete / tested / risks)
1. Database, RLS, storage policies, CI tests, weekly backup with restore test  <- this increment
2. App scaffold, Pages deployment, auth (email + password, signups off), RTL/LTR foundation
3. Local database, sync queue, conflict copies
4. Editor with `[[` links, sections, trust badges and sources
5. Full-screen Capture, Inbox triage
6. Library lists, Topic page, Search (English and Arabic, abbreviations)
7. Export, restore drill, iPhone and iPad testing

## Adjustments
1. Security: RLS enabled and forced on all 15 tables, four policies each, anon has no privileges. Cross-table references include owner_id (composite keys), so a row cannot point at another user's row. Storage bucket is private; every operation checks the first path folder equals the user's id. Tests assert all of this.
2. Backup: weekly Action dumps data and schema, copies storage files, restores into a scratch Postgres, compares row counts, verifies file counts and bytes, encrypts (AES-256), proves decryption, then uploads. Details in RESTORE.md.
3. Capture: its own full-screen route (`#/capture`), no tab bar, large writing area (18px, 1.7 line height, centred column on iPad), title optional, autosave to the device on every keystroke, one Done button. Source, specialty, link and image sit in a slim bar above the keyboard.
4. Capture button: no centre plus and no floating button. On iPhone, a pencil button at the trailing end of the bottom bar, after Home, Library, Inbox, Search. On iPad, a New note row at the bottom of the sidebar plus a pencil in the list toolbar. It never covers content and moves to the left in Arabic.
5. Writing: free-form editor is the base. Typing `[[` opens topic suggestions. A link to a page that does not exist yet is kept as a pending link and resolves when you create it. Suggested sections are optional chips only.
6. Language: logical CSS properties everywhere (start/end, not left/right), `dir` on the app and per paragraph, mirrored navigation and chevrons, bidirectional text fields, Arabic and English search with an alias table.
7. Sources: each section has a trust level (personal, guideline, reference, unverified), and sources carry publication date and last-verified date. A section with a dose-like field but no source shows Unverified.

## Known rule
Titles are unique per type. `[[Hypertension]]` that matches both a disease and a presentation asks which one.
