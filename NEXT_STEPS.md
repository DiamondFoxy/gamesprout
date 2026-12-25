# Next steps

## Exact next task

Test the .deb with the local AI on Ubuntu 24.04. It is the last Linux file in the releases that was not tried with the AI.

1. An Ubuntu test machine is needed. Ask the owner before the download, and name the file and its size. Drive E is almost full, so check the space first.
2. Build the .deb there with `pnpm build:deb`, install it with `apt`, and start it from the menu entry.
3. Turn on Ultra Lite, ask, stop, close, and end the app by force. No `llama-server` may stay behind.
4. Build the AppImage there too and start it on Fedora. Ubuntu 24.04 has glibc 2.39. The build for releases uses an older system.

It is done when TEST_RESULTS.md says whether the AI started, answered and stopped in the .deb.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 037.
