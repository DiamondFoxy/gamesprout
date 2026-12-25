# Next steps

## Exact next task

Make the multiplayer course longer (REMAINING_TASKS.md, item 6). "Multiplayer Basics" (`multiplayer-basics`) has four lessons: Establish authority, Replicate state, Test latency and Validate a match.

1. Add four lessons: Connect two players, Move smoothly over the network, Make a lobby, and Handle a lost connection. Copy the way `tutorials-ai.mjs` and `media-ai.mjs` in `scripts/learning-content/` are made.
2. Run every script in the real engine first, with two copies of the game on this computer. Godot 4.8 and Unity 6.3 are installed; the test projects are in `C:\dev\gs-media`. Unity needs the Netcode for GameObjects package, which is a download: ask the owner first.
3. Add the new lesson ids to `addedLessons` in `scripts/learning-content/build.mjs`, so older quizzes do not change.
4. Add pictures, Arabic search words and a browser test like `e2e/game-ai.spec.ts`. Run `pnpm seed`, `pnpm content:build` and `pnpm content:check`.

It is done when the course has eight complete lessons that open on desktop and phone size.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 024.
