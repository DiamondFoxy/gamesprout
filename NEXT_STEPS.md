# Next steps

## Exact next task

Let learners keep their assistant chats, only when they want to (REMAINING_TASKS.md, item 12). Today a chat is gone when the page is left.

1. Read `Conversation` and the `entries` state in `src/features/ai/screen.tsx`.
2. Saving is off at first. A learner turns on "Save my chats on this device" for their own account. Guests cannot save.
3. Save the question, the answer and the links to lessons. Never save attached files, pasted scripts or project code.
4. Show a list of saved chats: open, rename, delete one, delete all. Turning the setting off asks whether to delete them too.
5. Another account on the same device, also an admin, cannot open them. Deleting the account deletes its chats. Check this in Rust, not only on the screen.
6. Set a limit, such as 50 chats, and remove the oldest first. Say so on the page.
7. The assistant page says today that questions are never saved. Change that text when saving is on, and keep the admin counts as numbers only.
8. Arabic for all new text, and tests for a guest, two learners and an admin.

It is done when a saved chat is there after a restart, and tests show that nothing is saved while the setting is off and that no other account can read it.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 032.
