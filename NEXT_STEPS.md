# Next steps

## Exact next task

Make the game AI course longer (REMAINING_TASKS.md, item 6). "Enemy AI & Behavior Trees" (`enemy-ai-behavior-trees`) has four lessons: Design states, Store blackboard clues, Build a selector and Tune perception. The brief also asks for patrolling, finding a path, chasing and groups of enemies.

1. Add four lessons: Patrol a route, Find a path around walls, Chase and give up, and Move as a group. Write them like the other courses in `scripts/learning-content/`, with What, Where, How and Questions for Unity, Unreal and Godot.
2. Check every menu name and setting against the official documentation or the installed engine. Mark what could not be checked.
3. Use real engine screenshots, without personal information, or the drawn "where to find it" pictures.
4. Rebuild the lesson files and the assistant's knowledge, then run `pnpm content:check`.
5. Add Arabic search words for the new lesson titles, and a browser test that finishes one of them.

It is done when the course has eight complete lessons that open on desktop and phone size. Multiplayer, audio, Blender and "build your own engine" come after it.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 023.
