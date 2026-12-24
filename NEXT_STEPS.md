# Next steps

## Exact next task

Translate Code Lab into Arabic (REMAINING_TASKS.md, item 1), then the mistakes review page (`/review`), because lesson pages link to it. My Code, Engine Connect and Create come after that.

1. Wrap each visible text in `tr()` (or `msg()` for text outside a component) and add its Arabic to `src/i18n/ar.json`. The tests report any text without Arabic. Add the page to `isTranslated` in `src/i18n/index.ts` and to the list in `e2e/arabic.spec.ts`.
2. The test "untranslated pages say so" uses `/code-lab`. Change it to a page that is still in English.
3. Mark English lesson text with `{...inEnglish}` from `src/components/ui.tsx`. Keep code, engine names and menu paths left to right.
4. Two help articles use the English button names for Code Lab. Change them when Code Lab is in Arabic.
5. Check each screen in Arabic on desktop and phone size: no sideways scrolling, no cut-off text, no English sentences outside the lessons.

It is done when Code Lab and the mistakes review page are in Arabic and the tests check them on desktop and phone size.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 014.
