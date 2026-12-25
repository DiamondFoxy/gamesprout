# Next steps

## Exact next task

Test the labs with touch, item 4 in REMAINING_TASKS.md. All pulling was tested with a mouse only. No download is needed.

1. Send real touch events in the browser tests at phone size: pull the crate, a keyframe, a bone, the hand and the 3D picture.
2. Check that one finger can still scroll past each picture, and that the page does not scroll while something is pulled.
3. Check sliders with a finger, and that a second finger or a call that interrupts does not leave something stuck.
4. Fix what is wrong and keep the tests.

It is done when everything that can be pulled works with a finger, and a test proves it. A real phone still needs the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 047.
