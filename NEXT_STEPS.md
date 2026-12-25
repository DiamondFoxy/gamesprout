# Next steps

## Exact next task

Translate the admin pages into Arabic (REMAINING_TASKS.md, item 1). There are about 4,200 lines in `src/features/admin/`, so do it in parts. Start with the page frame, Dashboard and Users in `local-screen.tsx`.

1. Wrap the English text in `tr()` or `msg()` and add the Arabic to `src/i18n/ar.json`. The unit tests fail if a text has no Arabic.
2. Keep names, emails, ids and lesson content as they are, marked with `inEnglish` where they are English.
3. Add the finished pages to the Arabic browser tests on desktop and phone size, signed in as an admin with the stand-in service.
4. The test "untranslated pages say so" uses `/admin/user-testing`. Change it only when that page is translated.

The first part is done when the frame, Dashboard and Users show no English except names and content, fit both sizes, and the tests check them.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 018.
