# Next steps

## Exact next task

Make the admin page for the AI (REMAINING_TASKS.md, item 11). Admins can edit content, plans and users, but not the assistant.

1. Read how the other admin sections are made in `src/features/admin/screen.tsx`, and how the model list works in `src/features/ai/model-panel.tsx`.
2. Add an admin section "AI Assistant": turn the assistant on or off, and choose which of the four models learners may download. The settings use the same draft and publish steps as the other sections.
3. The assistant follows the published settings, also without an internet connection (the last known settings).
4. Show usage as numbers only: questions asked, answers from lessons, refused questions and errors, per day. Never store the text of a question. Say this on the page and in the privacy text.
5. Only admins can change the settings. Check it in the database rules too, not only on the screen.
6. Arabic for all new text. Browser tests for a guest, a learner and an admin, on desktop and phone size.

It is done when an admin can turn a model off and a learner no longer sees it, and when a test shows that no question text is saved.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 030.
