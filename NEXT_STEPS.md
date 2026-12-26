# Next steps

## Exact next task

Improve the video player (section 5 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md)).

1. Make one player part and use it for the lab videos and the two engine clips.
2. Add speed from 0.5 to 2, chapters from the subtitles, a transcript that jumps to a sentence, bookmarks and notes.
3. Save the place for each account in the same store as other progress, and continue there. Add the store's name to `STATE_KEYS`; a unit test checks it.
4. Test in English and Arabic, with the keyboard, on the phone size and in the real Windows app.

Then record the first task videos, so the way of working is proven before more courses are written: `public/learning/tasks/<task id>.mp4` with `.en.vtt` and `.ar.vtt`. Start with a course whose software is installed here, such as Godot. `node scripts/content-status.mjs` counts them.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 052.
