# Next steps

## Exact next task

Publish version 0.10.0. Everything is prepared, and a clear yes from the owner is needed first. Nothing may be pushed or released before that.

What the yes covers:

1. `pnpm release 0.10.0` pushes the branch and the tag `v0.10.0` to the public repository `gamesprout`. All work since 0.9.12 becomes public.
2. GitHub builds and signs the Windows, Linux and Android files and tests the Android app. This takes a while, and stops if GitHub Actions has a billing problem.
3. There is no `RELEASE_REPO_TOKEN` secret, so the finished files must be put into `gamesprout-releases` by hand or with the GitHub command line. From then on, installed apps offer the update.
4. Afterwards: check the update feed, and update a real installed 0.9.12.

Not part of it, each needs its own yes:

- Online content version 10. The new app does not need it. It would bring the new lessons to people who stay on 0.9.12, and must be tried with that version first.
- The website on GitHub Pages, and an RPM package.

It is done when the update feed names 0.10.0 and a real update from 0.9.12 works.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 051.
