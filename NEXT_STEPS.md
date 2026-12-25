# Next steps

## Exact next task

Show the lesson name beside steps that share a title in the top bar search (REMAINING_TASKS.md, item 1). Many steps are called "Try it" or similar, so the results look the same.

1. Find where the top bar search builds its results. Add the lesson name as a second line for steps and chapter sections.
2. Mark the lesson name with `inEnglish`, because lessons are in English.
3. Test it in both languages on desktop and phone size: long names must not make the search window wider than the screen.

It is done when no two results in the list look the same.

Then continue with item 2 in REMAINING_TASKS.md, the app name. Lesson text in Arabic should wait for the review by a fluent speaker, because it is a lot of text.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 021.
