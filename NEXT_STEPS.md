# Next steps

## Exact next task

Translate Engine Connect into Arabic (REMAINING_TASKS.md, item 1), then Create. After that, only the admin pages and the lessons themselves are in English.

1. Wrap each visible text in `tr()` (or `msg()` for text outside a component) and add its Arabic to `src/i18n/ar.json`. The tests report any text without Arabic. Add the page to `isTranslated` in `src/i18n/index.ts` and to the list in `e2e/arabic.spec.ts`.
2. The test "untranslated pages say so" uses `/engine`. Change it to a page that is still in English.
3. Add the message files from `src-tauri/src/engines/` to the message test in `src/i18n/i18n.test.ts`. `lab.rs` is already there.
4. Keep file paths, code, engine names and menu paths left to right. In Create, keep the game scene and the node graph left to right.
5. Check each screen in Arabic on desktop and phone size, and Engine Connect in the real Windows app: no sideways scrolling, no cut-off text, no English sentences outside the lessons.

It is done when Engine Connect and Create are in Arabic and the tests check them on desktop and phone size.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 015.
