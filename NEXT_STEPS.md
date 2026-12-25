# Next steps

## Exact next task

Prepare the next release, but do not publish it. Version 0.9.12 cannot restore a progress backup, and the fix is only in this copy.

1. Choose the next version number and set it in every place that needs it.
2. Turn "Unreleased" in the changelog into short release notes for users.
3. Update from 0.9.12 to the new build on a copy of the data, and check that progress, settings and saved work are kept.
4. Build the Windows package and check it. Do not sign or upload anything.
5. List what the owner must do to publish.

It is done when a yes from the owner is all that is missing. Nothing may be pushed or released before that.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 050.
