# Next steps

## Exact next task

Build and test an RPM package for Fedora and openSUSE (REMAINING_TASKS.md, item 10). Releases have a .deb and an AppImage today. The test build on GitHub (`.github/workflows/build.yml`) also makes an RPM, but nobody has installed or started one, and releases do not offer it.

1. Read `scripts/build-linux-wsl.mjs`, `scripts/build-linux-wsl.sh` and the bundle settings in `src-tauri/`.
2. See what the Linux system on this computer already has. Ask the owner before downloading a Fedora system or other tools.
3. Build the RPM. Check its files, its dependencies, the start menu entry and the `gamedevlearning://` links.
4. Install and start it on a real Fedora system, with the start-up fix from 0.9.9. If that is not possible here, say "built, not started".
5. Look at what Flatpak, Snap, AUR and Nix would need, and write it down. Build nothing that needs an account.
6. Publish nothing. The in-app updater must not offer a wrong file to RPM users.

It is done when the RPM is built from the project, and TEST_RESULTS.md says exactly what was started and on which system.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 034.
