# Next steps

## Exact next task

Add the suggested pricing (section 31 of the brief): Free $0, Student $1.99, Plus $3.99 and Pro $6.99 a month.

1. Read `src/features/pro/` and the admin "Plans & Pricing" page first. Keep existing accounts and what they have unlocked.
2. Put names, prices and features of the plans in one configuration that admins can edit. Do not fix prices in the screens.
3. Decide what the Student plan includes and how a student is confirmed. Ask the owner if this is unclear.
4. Keep payments in demo mode, and say so on the page. Do not connect a payment provider.
5. Write new text through `tr()` and add the Arabic.
6. Test every plan as a guest, learner and admin, on desktop and phone.

It is done when an admin can change a price and every screen shows it, and no existing user loses access.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 005.
