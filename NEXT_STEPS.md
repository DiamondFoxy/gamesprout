# Next steps

## Exact next task

Make a "Build your own small engine" course (REMAINING_TASKS.md, item 6). The app has only two text guides about this now.

1. Plan about six short lessons that build one tiny 2D engine in C++ with only Windows functions: Open a window, Keep a steady game loop, Draw a rectangle, Read the keyboard, Stop at walls, and Play a sound.
2. Write and run the whole program first, in a new folder in `C:\dev\gs-media`. The Visual Studio C++ tools are installed here. Do not download extra libraries.
3. The course is not about one existing engine. Give it its own tab, like the Blender course (`tutorials-blender.mjs` and `media-blender.mjs` in `scripts/learning-content/`).
4. Compile the code of every lesson on its own, exactly as a learner would copy it.
5. Take pictures without personal information. Add the course to `content/paths.txt`, Arabic search words and browser tests. Older quizzes must not change.

It is done when a learner can follow the lessons from an empty file to a window with a player that moves, stops at walls and makes a sound.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 027.
