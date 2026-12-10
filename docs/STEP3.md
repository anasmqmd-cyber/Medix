# Step 3 guide: local database and sync

What is new: your data now lives on the device first (works offline) and syncs with Supabase. There is a temporary "Test tools" block in Settings so you can prove it works before the real editor exists (step 4).

## A. Add the files
In your Codespace: upload medix-step3.zip, then

    unzip -o medix-step3.zip && rm medix-step3.zip
    npm install
    npm run typecheck
    npm test
    npm run build

Send me any red error text. Do not push until all four pass. The sync tests (npm test) run the real local database against a simulated server.

## B. Publish
    git add -A && git commit -m "Medix step 3: local database and sync" && git push

Wait for the deploy Action to turn green. Fully close the app on the phone and reopen it (Home Screen icon) so it loads the new version. If it still looks old, open the address in Safari once.

## C. Phone tests (Settings screen, Sync and Test tools)
1. Tap "Add test topic". "Waiting to upload" goes to 1, then back to 0 and the status says Up to date. In Supabase, Table Editor, topics: the row "Sync test ..." is there.
2. Turn on Airplane mode. Tap "Add test topic" twice. Status says Offline, waiting to upload: 2. Turn Airplane mode off and wait a few seconds (or tap Sync now): waiting goes to 0 and both rows appear in Supabase.
3. Close and reopen the app while offline: "Topics on this device" still shows your topics.
4. Conflict test: (a) online, add a test topic and let it sync. (b) Airplane mode on, tap "Edit newest test topic". (c) On your iPad, in Supabase Table Editor, change that row's title. (d) Airplane mode off. A conflict appears: the server title stays, your version is kept aside. Tap "Use my version": after sync the Supabase row has your title.
5. Tap "Remove test topics": they disappear locally and (after sync) show deleted_at in Supabase.
6. Arabic mode: the new Sync block reads right to left.

Clean up later: in Supabase SQL Editor run
    delete from public.conflicts; delete from public.topics where title like 'Sync test%';
(keep your 'Backup test topic' if you still want the backup test data.)
