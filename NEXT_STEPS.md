# Next steps

## Exact next task

Write a short GameMaker course (REMAINING_TASKS.md, item 6). GameMaker LTS 2026 is installed on this computer. Follow the Roblox course, which shows how to add a course for one engine.

1. Add `gamemaker` as an engine next to `roblox` in `src/features/learning/structured.ts` and `scripts/learning-content/common.mjs`.
2. Write four to six beginner lessons: make a project and a room, sprites and objects, move with the keyboard in GML, a coin to collect, a score, and testing the game.
3. Check every menu, panel and script in the official GameMaker manual, and in GameMaker where no account is needed. Mark anything that could not be checked.
4. Take pictures without personal information.
5. Show GameMaker in the engine choice and the search, and update APP_COMPATIBILITY.md.
6. Test as a guest, learner and admin, on desktop and phone, like `e2e/roblox.spec.ts`.

It is done when a beginner can follow the course from an empty project to a small game, and the tests prove that each lesson opens and saves its progress. Then do the same for Clickteam.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 010.
