# Next steps

## Exact next task

Test the local AI on Linux, in the Fedora test machine from checkpoint 034 (REMAINING_TASKS.md, item 9).

1. Start the machine: see "Fedora test machine" in RESUME_INSTRUCTIONS.md.
2. In the installed app, download the AI engine and the smallest model. Check the size first, and ask the owner before any download that is not in `src-tauri/src/ai.rs`.
3. Ask a game question, stop an answer, refuse an off-topic question, and close the app. No `llama-server` may stay behind.
4. Kill the app and see whether `llama-server` stays. It is known to do so on Linux. Fix it.
5. Give the machine 4, 6 and 8 GB of memory and see which model the app recommends and whether it runs.
6. Fix the white box in the password strength bar and the brown lists on Linux.

It is done when TEST_RESULTS.md says what worked on Fedora with each amount of memory. macOS cannot be tested here.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 035.
