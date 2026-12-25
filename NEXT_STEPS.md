# Next steps

## Exact next task

Read the app name from `src/app.config.ts` in the files that still have it written in them (REMAINING_TASKS.md, item 2). The brief says not to hardcode the name.

1. Search `src/` for "GameSprout", and leave out tests, `app.config.ts` and the changelog.
2. In translated texts, use `{app}` in the English text and in `src/i18n/ar.json`, and pass the name to `tr()`.
3. Keep the internal names: `com.gamedev.learning`, `gamedevlearning://`, `game-dev-learning` and `GameDevLearningHelper`. Changing them would lose saved progress or break installed plugins.
4. Names in Rust, the engine plugins, installers and web pages cannot read this file. List them in one place, or check them with a script.
5. Add a unit test that fails if the name is written directly in `src/` again.

It is done when changing the name in one place changes it on every screen in both languages.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 022.
