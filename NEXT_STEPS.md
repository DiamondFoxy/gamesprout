# Next steps

## Exact next task

Write a short Clickteam Fusion 2.5 course (REMAINING_TASKS.md, item 6). The free edition is installed on this computer. Follow the GameMaker course, which shows how to add a course for one engine.

1. Add `clickteam` as an engine next to `gamemaker` in `src/features/learning/structured.ts` and `scripts/learning-content/common.mjs`. Search for `gamemaker` to find the other places.
2. Find out what the free edition can do before planning the lessons, for example the number of frames and objects.
3. Write four to six beginner lessons: a new application and a frame, active objects, movement, the Event Editor, a coin and a score, and testing the game. Clickteam uses event rows instead of typed code, so decide how a lesson shows them.
4. Check every menu and event in the official Clickteam help and in the program. Mark anything that could not be checked.
5. Take pictures without personal information.
6. Show Clickteam in the engine choice and the search, and update APP_COMPATIBILITY.md.
7. Test as a guest, learner and admin, on desktop and phone, like `e2e/gamemaker.spec.ts`.

It is done when a beginner can follow the course from an empty application to a small game, and the tests prove that each lesson opens and saves its progress.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 011.
