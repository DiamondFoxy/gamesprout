# Next steps

## Exact next task

Make short videos for the new screens (REMAINING_TASKS.md, item 8). The brief asks for videos with subtitles and transcripts, and the new screens have none.

1. Plan four clips of 20 to 40 seconds: Physics Lab, Animation Lab, Cinematics Lab and the AI Assistant.
2. Look at how the older lesson clips are stored and shown (`how.video` in the lesson files) and use the same player.
3. Record the real app with a test account that has no personal information. No sound is needed.
4. Write English and Arabic subtitles (WebVTT) and a text version under each video.
5. Keep each file small, load it only when the learner presses play, and respect the "reduce motion" setting.
6. Add browser tests: the video plays, the subtitles can be chosen, and the text version can be read without the video.

It is done when each of the four screens has a working video with subtitles in both languages and a text version, on desktop and phone size.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 028.
