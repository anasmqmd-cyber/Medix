# Step 2 guide: app shell, login, GitHub Pages

Your app address will be: https://anasmqmd-cyber.github.io/Medix/
(The repository name is case-sensitive: Medix.)

## A. Add the files
1. GitHub, your Medix repository, Code, Codespaces, open your Codespace (or create one).
2. Upload medix-step2.zip (Explorer, Upload), then in the terminal:

       unzip -o medix-step2.zip && rm medix-step2.zip

## B. Build it in the Codespace first (catches errors before GitHub does)
       npm install
       npm run typecheck
       npm test
       npm run build

Each command must finish without red errors. If one fails, copy the error text to me. Do not push yet.

## C. Publish
       git add -A && git commit -m "Medix step 2: app shell" && git push

## D. Turn on GitHub Pages (once)
GitHub, repository Settings, Pages, Build and deployment, Source: choose GitHub Actions. Then Actions, deploy, Run workflow if it has not started. The first deploy takes 2 to 4 minutes.

## E. Try it on your iPhone
1. Safari, open https://anasmqmd-cyber.github.io/Medix/
2. Sign in with your Supabase user (the email and password you created).
3. Share button, Add to Home Screen. Open Medix from the Home Screen.

## What to test (tell me what you see)
- Sign in works. A wrong password shows an error. There is no sign-up button.
- Settings, Connection: it says connected and "Topics in your library: 1" (your test topic).
- Switch language to Arabic: the layout flips (text, navigation, pencil button on the left side of the bar).
- Light, dark and automatic appearance work.
- The pencil opens a full-screen page with no tab bar. The X returns home.
- On iPad (wide screen) a sidebar replaces the bottom bar, with New note at the bottom.
- Close the app, turn on Airplane mode, reopen: the shell still opens. (Data access offline arrives in step 3.)
- Sign out works.
