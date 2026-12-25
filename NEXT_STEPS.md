# Next steps

## Exact next task

Translate the next admin sections into Arabic (REMAINING_TASKS.md, item 1): Content, Glossary, Code Lab and Media Library. They are `DraftEditor` and `Media` in `src/features/admin/local-screen.tsx`, and `learning-editor.tsx`, `forms.tsx`, `step-editor.tsx` and `editor-fields.tsx`.

1. Wrap the English text in `tr()` or `msg()` and add the Arabic to `src/i18n/ar.json`. The unit tests fail if a text has no Arabic.
2. Keep lesson content, ids and field names from the data as they are, marked with `inEnglish`.
3. `LocalAdmin` puts unfinished sections inside `PageLanguage`. Take each finished section out of it.
4. Add the sections to the Arabic browser tests. `signInAs(page, "admin")` in `e2e/sign-in.ts` gives a stand-in admin with two users.
5. The test "admin sections without Arabic say so" uses Content. Point it at a section that is still in English.

It is done when these four sections show no English except content, fit both sizes, and the tests check them. Then do the other sections and User Testing.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 019.
