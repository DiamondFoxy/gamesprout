# Next steps

## Exact next task

Use the Arabic game words in the other searches (REMAINING_TASKS.md, item 1): Tutorials, the glossary and the top bar.

1. `toEnglish` in `src/features/ai/arabic.ts` turns Arabic game words into the English words that the lessons use. The list is `content/ai/arabic.json`.
2. In each search, keep the current results and add the ones found with `toEnglish`. Do not change what English searches find.
3. Load the word list only when Arabic is typed, so that the app does not start slower.
4. Add tests on desktop and phone size, for example "مصادم" in the glossary and "حفظ" in Tutorials.

It is done when common Arabic game words find lessons and glossary terms in all three searches, English results are unchanged, and the tests check both.

After that, translate the admin pages. The test "untranslated pages say so" uses `/admin/user-testing`; change or remove it when no English page is left.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 017.
