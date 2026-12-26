# Next steps

## Exact next task

Let the assistant plan a game (section 17 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md)). A learner describes an idea, and the app makes an editable plan in the Game Planner.

1. Do not let a small model draw a diagram freely. It chooses a style from `styles` and systems from `systems` in `src/features/planner/`, as checked data. `architecture()` then draws the plan, and `guide()` gives the lists.
2. Without a model, search words in the idea have to be enough for a useful plan.
3. Add roadmap, checklist, network and database for the chosen systems, and an estimate of how difficult the game is.
4. Then changes of an open diagram by the assistant, for example "add a shop", which can be undone.

After that, in the order of section 32: courses about lighting, characters and hitboxes, sound, optimization, large maps and subtitles. A second GDScript course also remains, and a video for each of the 18 diagrams and 23 game styles.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 059.
