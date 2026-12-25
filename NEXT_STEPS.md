# Next steps

## Exact next task

Make the Figma design system (REMAINING_TASKS.md, item 7). The design file has screens, but no shared components.

1. Ask the owner to be signed in to Figma. Never handle the password.
2. Read the real values from the app first: the colours in `src/styles.css`, the text sizes, the spacing and the corner sizes.
3. In the GameSprout design file, add a page "Design system" with colour styles for dark and light, text styles, and spacing.
4. Add components for buttons, chips, cards, inputs, the lesson step and the short video, each with its states.
5. Show one screen in English and in Arabic that uses only these components.
6. Compare the result with the real app, and write the differences down. Change nothing else in the owner's Figma account and publish nothing.

It is done when the page exists, every component has its states, and the values match the app.

If Figma is not available, do the admin AI page instead (REMAINING_TASKS.md, item 11).

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 029.
