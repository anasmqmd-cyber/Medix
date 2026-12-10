# Step 4 guide: editor, Capture, Inbox

New: a real writing screen (the pencil), saved on the device as you type, uploaded by sync, and an Inbox that lists your notes.
Not in this step: topic pages with sections, filing a note into a topic, trust badges on sections, tables, images, collapsible blocks, search. They come next.

## A. Add the files
In your Codespace: upload medix-step4.zip, then

    unzip -o medix-step4.zip && rm medix-step4.zip
    npm install
    npm run typecheck
    npm test
    npm run build

Send me any red error text. If all pass:

    git add -A && git commit -m "Medix step 4: editor, capture, inbox" && git push

Wait for the deploy to go green, then fully close and reopen the app.

## B. Phone tests (iPhone first, then iPad)
1. Tap the pencil. A full-screen page opens with no bottom bar and the keyboard up. Type a few lines. "Saved on this device" appears. Tap Done.
2. Home shows "Notes to organize: 1". Tap it: the note is in the Inbox. Tap the note: it opens with your text.
3. The bar above the keyboard stays visible above the keyboard (it must not hide behind it). Buttons: Source, Specialty, Topic, then Bold, Italic, Heading, bullets, numbers, checklist, [[ ]].
4. Try each format button. The keyboard must stay open when you tap them.
5. Type [[ . A list of your topics appears above the keyboard (your "Sync test" topics if you still have them). Tap one: it becomes a link. Type [[Something new]] fully: it becomes a dashed "pending" link.
6. Arabic: type an Arabic line and an English line. Each line takes its own direction. Switch the app to Arabic: the writing page and bar mirror.
7. Source: tap Source, choose a type, enter a name, add a date, Save. Specialty: the list of specialties appears (names only). Pick one. Both show a check mark.
8. Close the page by tapping X in the middle of typing, reopen the note: nothing is lost.
9. Airplane mode: write a note, Done. Turn it off: it syncs. In Supabase Table Editor, captures shows the note with your title and text.
10. Inbox: Archive removes a note from the Inbox. Delete removes it. (After sync they show status archived / deleted_at in Supabase.)

Tell me what works, and exactly what looks wrong (screenshots help), especially the keyboard bar and [[ list on iPhone.

## Known limits
- A [[link]] is stored in the note but is not tappable yet (topic pages come next).
- Pasting a picture does nothing yet (attachments come later).
