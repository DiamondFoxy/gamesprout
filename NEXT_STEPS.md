# Next steps

## Exact next task

Make the audio course longer (REMAINING_TASKS.md, item 6). "Game Audio Basics" has three lessons: Record a sound, Balance the mix, and Add variation.

1. Add four lessons: Place a sound in the world, Fade between two music tracks, Pause and mute all sound, and Add volume settings that are saved. Copy the way `tutorials-net.mjs` and `media-net.mjs` in `scripts/learning-content/` are made.
2. Add `|free` at the end of the course line in `content/paths.txt`. Courses with four or more lessons need a paid plan without it, and this course is open to everyone now. Keep it open unless the owner decides something else.
3. Add the course to `longerCourses` in `scripts/learning-content/build.mjs`. That rule counts from lesson 5, but here the new lessons start at 4, so extend it first. Older quizzes must not change.
4. Run every script in the real engine first. Godot 4.8 and Unity 6.3 are installed; the test projects are in `C:\dev\gs-media`. Sounds must be made by us, not taken from others.
5. Add pictures, Arabic search words and the course to `e2e/longer-courses.spec.ts`. Run `pnpm seed`, `pnpm content:build` and `pnpm content:check`.

It is done when the course has seven complete lessons that open on desktop and phone size.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 025.
