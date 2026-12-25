# Next steps

## Exact next task

Translate the last admin sections into Arabic (REMAINING_TASKS.md, item 1): Plans & Pricing, Support and User Testing. They are `src/features/admin/plans-editor.tsx`, `src/features/help/admin.tsx` and the `/admin/user-testing` pages.

1. Wrap the English text in `tr()` or `msg()` and add the Arabic to `src/i18n/ar.json`. The unit tests fail if a text has no Arabic.
2. Keep plan text, ticket text and participants' answers as they are written, with `dir="auto"`.
3. In `LocalAdmin` (`src/features/admin/local-screen.tsx`), take Support and Plans & Pricing out of `PageLanguage`. Add `/admin/user-testing` to `isTranslated` in `src/i18n/index.ts`.
4. Add them to the Arabic browser tests. `signInAs(page, "admin")` in `e2e/sign-in.ts` gives a stand-in admin. The tests "admin sections without Arabic say so" (Support) and "untranslated pages say so" (User Testing) then need another page or can go.

Do not translate `screen.tsx`, `forms.tsx`, `step-editor.tsx`, `people-media.tsx`, `training.tsx` and `data.ts` in `src/features/admin`. The app does not use these older files.

It is done when these sections show no English except content, fit both sizes, and the tests check them. Then use the Arabic button names in the Arabic help articles.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 020.
