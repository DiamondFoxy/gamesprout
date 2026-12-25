# Next steps

## Exact next task

Test the AppImage and the .deb with the local AI. These two are the Linux files in the releases, and only the RPM was tested with the AI.

1. An AppImage sets `LD_LIBRARY_PATH` for its own files. `llama-server` would get it too and could load wrong libraries. See `start_server` in `src-tauri/src/ai.rs`. Remove that setting for the AI process if it causes trouble.
2. Building an AppImage downloads helper programs. Ask the owner first, and name the files and sizes.
3. Run it in the Fedora test machine. Turn on Ultra Lite, ask, stop, close, and end the app by force.
4. For the .deb, an Ubuntu 24.04 machine is needed. Ask before that download too.
5. Check that both start on an older system than they were built on.

It is done when TEST_RESULTS.md says for both files whether the AI started, answered and stopped.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 036.
