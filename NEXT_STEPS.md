# Next steps

## Exact next task

Record the first task videos (sections 3 and 4 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md)), so the way of working is proven before more courses are written.

1. Take one Godot lesson. Godot is installed here. Use a new, empty project, and show no personal names or folders.
2. Record each task as `public/learning/tasks/<task id>.mp4` with `.en.vtt` and `.ar.vtt`.
3. Show it in the task page with `VideoPlayer`, with its sentences and chapters. Add the parts of section 5 that are still open: project files to download, and links to related terms.
4. Run `node scripts/content-status.mjs`. It plays and counts them.
5. Note the time and file size of one video. The plan for all of them depends on it.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 053.
