# Medix step 1: setup guide (iPad or iPhone, no computer needed)

You need: a GitHub account, a Supabase account, and medix-step1.zip saved in the Files app.
Stop at every CHECKPOINT and send me what it asks for. Do not skip ahead.

## Part 1. GitHub: create the repository and upload the files

1. Safari, github.com, sign in. Tap the + (top right), New repository.
2. Repository name: medix. Choose Public. Tick "Add a README file". Tap Create repository.
   Public is required for free GitHub Pages. The repo holds code only, never medical content or secrets.
3. On the repository page tap the green Code button, then the Codespaces tab, then "Create codespace on main". Wait about a minute. A code editor opens in Safari.
4. Upload the zip: in the Explorer panel on the left, touch and hold empty space (or tap the ... menu), choose Upload, pick medix-step1.zip from Files.
5. Open the terminal: tap the three-line menu at the top left, Terminal, New Terminal. Type this and press return:

       unzip -o medix-step1.zip && rm medix-step1.zip && ls -a

   You should see: .github  .gitignore  README.md  docs  scripts  supabase
6. Publish the files. Type:

       git add -A && git commit -m "Medix step 1" && git push

7. Go to your repository on github.com, tap the Actions tab. If GitHub shows a button to enable workflows, tap it. The run called db-tests starts by itself and takes 1 to 2 minutes.

CHECKPOINT 1: db-tests shows a green check. If it is red, open the run, tap the red step, and send me a screenshot.

## Part 2. Supabase: create a staging project and test the security

1. supabase.com, sign in, New project. Name: medix-staging. Database password: tap Generate, then copy it into your Passwords app right away. Region: the closest one to you. Plan: Free. Create, and wait about 2 minutes.
2. Create your login: Authentication, Users, Add user, Create new user. Enter your email and a password, tick Auto Confirm User, create it. Tap the new user and copy the User UID into Notes. You need it in Part 3.
3. Stop strangers signing up: Authentication, Sign In / Providers, switch OFF "Allow new users to sign up", Save. (The wording may differ slightly. Tell me what you see if you can't find it.)
4. Install the database design: on GitHub open the file supabase/migrations/0001_medix_core.sql and tap the copy icon (Copy raw file). In Supabase open SQL Editor, New query, paste, Run. If a warning about destructive operations appears, choose to run it anyway. Expected result: "Success. No rows returned."
5. Run the security tests: copy supabase/tests/0001_rls_test.sql the same way, paste into a new query, Run. Expected last result: ALL RLS TESTS PASSED - test data rolled back. The tests create two fake users, try to break in, and roll everything back.

CHECKPOINT 2: Steps 4 and 5 passed. Send a screenshot of any red error.

## Part 3. Add a small test set so the backup has something real to protect

1. In Supabase tap Storage. The bucket called attachments should already exist. Open it, Create folder, name it exactly your User UID, open the folder, Upload file, and upload any small photo or PDF. Note its exact file name.
2. SQL Editor, New query, paste this, replace the three placeholders (keep the quote marks), Run. Use image/jpeg for .jpg or .jpeg files, image/png for .png, application/pdf for PDFs.

       with t as (
         insert into public.topics (owner_id, type, title)
         values ('YOUR_USER_UID', 'disease', 'Backup test topic') returning id)
       insert into public.attachments (owner_id, topic_id, name, mime, size_bytes, bucket_path, created_at)
       select 'YOUR_USER_UID', t.id, 'YOUR_FILE_NAME', 'image/jpeg', 0,
              'YOUR_USER_UID/YOUR_FILE_NAME', now() - interval '2 days' from t;

   The row is dated 2 days ago on purpose so the backup treats a missing file as an error.
3. Check: run `select count(*) from public.attachments;` The answer should be 1.

## Part 4. Add the four secrets to GitHub

GitHub, your medix repository, Settings, Secrets and variables, Actions, New repository secret. Add these four, one at a time (name exactly as written):

1. SUPABASE_URL. In Supabase: Project Settings (gear icon), API. Copy "Project URL" (looks like https://abcdefgh.supabase.co).
2. SUPABASE_SERVICE_ROLE_KEY. Same page, API Keys, Legacy API Keys tab, service_role, Reveal, copy. This key can read everything. Never paste it in chat, in the repo, or in the app. If you can't find a Legacy tab, tell me what you see.
3. SUPABASE_DB_URL. Tap Connect at the top of the project, choose the Session pooler connection string, copy it. It looks like postgresql://postgres.abcdefgh:[YOUR-PASSWORD]@aws-0-eu-...pooler.supabase.com:5432/postgres. Replace [YOUR-PASSWORD] (with the brackets) by your database password. If the password contains symbols such as @ : / ? # %, reset it first (Project Settings, Database, Reset database password) to one made of letters and numbers only.
4. BACKUP_PASSPHRASE. Make a long random phrase (the Passwords app can generate one), save it in your Passwords app as "Medix backup passphrase", and paste it. If you lose it, your backups cannot be opened.

## Part 5. Run the backup

1. GitHub, Actions, weekly-backup (left list), Run workflow, Run workflow. It takes 3 to 6 minutes.
2. Open the run and tap each step to read it. Logs only show counts, never your notes. Expected lines:
   - tables in dump: 15
   - missing_files|0
   - backup: 1|NNN   source: 1|NNN   (the same on both sides)
   - database restore: row counts match
   - restore test passed: database rows and files are consistent
   - encrypted backup created and decrypts correctly
3. At the bottom of the run page, under Artifacts, there is medix-backup (the encrypted file).

CHECKPOINT 3: send me the final status of both Actions and the log lines above. I review them before anything else is built.

## Cleaning up the test data later
In Supabase SQL Editor: `delete from public.topics where title = 'Backup test topic';` then delete the file in Storage.
