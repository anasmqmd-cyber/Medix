# MedVault (web, Phase 2b: design system and app shell)

Status: sample data only. No Supabase, no offline storage, no PWA install yet. Nothing here has been run in a browser by the author; follow the checks below.

## Run in GitHub Codespaces (from iPad)
1. Create a private repo, open it, then Code > Codespaces > Create codespace.
2. Upload this folder's contents (Explorer > Upload) or the zip, then in the terminal: `unzip medvault-web.zip -d .` if needed.
3. `npm install`
4. `npm test` (domain unit tests) and `npm run typecheck`
5. `npm run dev`, then open the forwarded port 5173 in Safari.

## What exists
- Tokens (light, dark, system), safe areas, bottom nav, three-line menu, desktop side rail.
- Screens with sample data: Home, Notes (folders, drugs, diseases), Disease, Drugs, Labs, Search, History (Quick Check), Quick Note editor, Settings.
- Domain logic with tests: review status, Quick Note title default.

## Not built yet
Supabase auth and data, editing, versions, offline sync, PWA manifest and icons, Arabic and RTL, reminders, image gallery, real search index.
