# Contributing

1. Install Node.js 24, pnpm and, for the desktop app, Rust.
2. Run `pnpm install`, then `pnpm dev` for the web version or `pnpm tauri dev` for the desktop app.
3. Make your change on a new branch. Add a test when you fix a bug or add a feature.
4. Run the checks in [RESUME_INSTRUCTIONS.md](RESUME_INSTRUCTIONS.md#checks).

**Lessons and guides:** link the official manual, name the engine version, and try the steps in the engine before you say they work. After editing `content/ai/guides.json` or `errors.json`, run `pnpm ai:knowledge`.

**Pictures and sound:** only add files you made or have permission to share. Say where they came from.

Never commit passwords, keys or `.env` files.
