# Restore drill (do this once before you trust the backup)

The weekly Action already proves three things: every table's row count restores correctly into a scratch database, every attachment row has its file in the backup, and the encrypted file decrypts. It does not restore into a real Supabase project. This drill does, and it covers both the database rows and the storage files.

You will use a second, empty Supabase project, so your real one is never touched.

## What you need
- The latest medix-backup artifact (GitHub, Actions, weekly-backup, open a green run, Artifacts, medix-backup). It downloads as a zip containing one .gpg file.
- Your BACKUP_PASSPHRASE and your old User UID (Supabase, Authentication, Users).

## Steps
1. Create a new Supabase project called medix-restore-test (same as SETUP Part 2 step 1). Save its database password. Note its Project URL, its legacy service_role key, and its Session pooler connection string (SETUP Part 4, with this project's values).
2. Install the database design: SQL Editor, paste supabase/migrations/0001_medix_core.sql, Run.
3. Open a Codespace on your medix repository (Code, Codespaces). In the terminal install the tools once:

       sudo apt-get update && sudo apt-get install -y postgresql-client

4. Upload the downloaded zip into the Codespace (same way as the upload in SETUP Part 1), then:

       mkdir -p restore && unzip -o medix-backup*.zip -d restore
       read -rs P; gpg --batch --pinentry-mode loopback --passphrase "$P" -d restore/medix-backup-*.gpg | tar -xz -C restore; unset P

   Type the passphrase and press return (nothing shows while you type). You should now see restore/data.sql, restore/schema.sql, restore/storage, restore/migrations. The folder restore/ is ignored by git and must never be committed.
5. Create your login with the SAME User UID as before. Replace the capital words, run it as one command:

       URL="https://NEWPROJECT.supabase.co"; KEY="NEW_SERVICE_ROLE_KEY"
       curl -s -X POST "$URL/auth/v1/admin/users" -H "apikey: $KEY" -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" -d '{"id":"OLD_USER_UID","email":"you@example.com","password":"a-long-password","email_confirm":true}'

   The reply must contain the same id you sent. If it shows another id or an error, stop and send it to me. Your data belongs to that id, so the restore cannot continue without it.
6. Load the database rows (use the new project's session pooler string):

       DB="postgresql://postgres.NEWREF:NEWPASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres"
       (echo "set session_replication_role = replica;"; cat restore/data.sql) | psql "$DB" -v ON_ERROR_STOP=1 -q

   If it complains about "transaction_timeout", delete that one line from restore/data.sql and run it again.
7. Load the storage files (this puts every file back at the same path, which is what links it to its attachment row):

       SUPABASE_URL="$URL" SUPABASE_SERVICE_ROLE_KEY="$KEY" node scripts/storage.mjs restore restore/storage

   It prints files|bytes. Compare with restore/storage-backup.txt. They must be identical.
8. Verify the database: both commands must print identical output:

       bash scripts/table-counts.sh "$DB" > /tmp/now.txt; diff restore/dump-counts.txt /tmp/now.txt && echo COUNTS MATCH

9. Verify the relationship between rows and files:

       psql "$DB" -At -f scripts/check-attachments.sql

   Required: missing_files|0. orphan_files|N is informational.
10. Final human check: in the new project open Storage, attachments, your folder, and open the test photo. Then log in with your restored user in the app once the app exists.
11. Delete the test project (Project Settings, General, Delete project) and the restore/ folder.

## If something fails
Send me the exact command and the first error line. Never send keys, passwords, or the passphrase.
