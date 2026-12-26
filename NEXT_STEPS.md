# Next steps

## Exact next task

Write the Luau course for beginners (section 10 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md)): syntax, tables, functions, instances, events, local and server scripts, remote events, and how Luau differs from Lua, with a video for each task.

1. The texts, scripts and places are written: `tutorials-luau.mjs`, `luau-code.mjs`, `luau-projects.mjs` and `luau-places.mjs` in `scripts/learning-content/`. They are not in the app yet, because no script has run in Roblox Studio.
2. Run every script in Roblox Studio and film each task. A helper plugin in Studio would do the steps. The automatic safety check refused to install it, so the owner has to allow it first. `ffmpeg` can film the window of Studio alone (`gfxcapture`), also when it is covered. A test with one simulated player shows "Player1" and not the name of the account.
3. After that, a second GDScript course: 3D movement, animation, AI navigation, multiplayer, inventories and optimization.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 057.
