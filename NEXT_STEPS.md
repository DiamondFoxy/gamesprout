# Next steps

## Exact next task

Let an interrupted model download continue (REMAINING_TASKS.md, item 12). A model is 0.5 to 2.7 GB, and today a lost connection or Cancel deletes everything that arrived.

1. Read `download` in `src-tauri/src/ai.rs`. It writes to a temporary file that is deleted on failure.
2. Keep the partial file in the models folder under a fixed name. Continue with an HTTP Range request, and start again when the server does not answer with 206 or the right start.
3. Hash the part that is already there before continuing. The whole file must still match its SHA-256 before it is used, and a wrong file is deleted.
4. Show "Continue download" with the part that is done, and a way to delete the partial file. Check the free disk space first.
5. Test it in Rust with a small local server: cut the connection, continue, a server without Range, a changed partial file, and Cancel. No large downloads are needed.
6. Arabic for all new text.

It is done when a download that was cut continues from where it stopped, also after the app was closed.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 031.
