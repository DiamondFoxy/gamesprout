# Next steps

## Exact next task

Continue the Arabic translation (REMAINING_TASKS.md, item 1). The main screens are done. Sign-in, Tutorials, Chapters, Rewards, Create, Code Lab, Glossary, Engine Connect and Help are still in English.

1. Start with sign-in, Tutorials and Help, because every new user sees them.
2. Wrap each visible text in `tr()` (or `msg()` for text outside a component) and add its Arabic to `src/i18n/ar.json`. The tests report any text without Arabic.
3. Keep engine names, menu names and code in English, left to right.
4. Translate only the screens, not the lessons themselves. Say so in KNOWN_ISSUES.md.
5. Check each screen in Arabic on desktop and phone size: no sideways scrolling, no cut-off text, no English sentences outside the lessons.
6. Continue with the other screens in the list, one at a time.

It is done when sign-in, Tutorials and Help are fully in Arabic and the tests check them on desktop and phone size.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 012.
