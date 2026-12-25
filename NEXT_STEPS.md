# Next steps

## Exact next task

Check the other pages in every colour theme. Only the labs were measured. No download is needed.

1. Move the measuring in `e2e/themes.spec.ts` to a file that other tests can use.
2. Measure the text and the icons of the main pages in each theme: Home, Create, Tutorials, a lesson, Chapters, Glossary, Engine Connect, Rewards, Unlocks, Plans, Settings, Code Lab, AI Assistant, Free Resources and Help.
3. Fix what is weak in the shared styles, not page by page.
4. Keep the test.

It is done when the text on these pages has at least 4.5 to 1 in every theme, and a test proves it.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 049.
