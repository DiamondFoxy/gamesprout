# Next steps

## Exact next task

Build a cinematics workspace (REMAINING_TASKS.md, item 5), in the same way as Animation Lab in `src/features/animation/`. Use the shared parts in `src/features/workspace/`.

1. Build one page where a learner puts three or four camera shots in order in a small scene.
2. For each shot, change its length, shot size (wide, medium, close-up), camera movement (still, pan, dolly, zoom) and the cut or fade to the next shot.
3. Play the whole sequence, and show each shot as a card like a storyboard.
4. Explain each term in one or two short sentences, and show where it is in Unity, Unreal and Godot. Check each location before writing it.
5. Add Reset, keyboard control and reduced motion. Write new text through `tr()` and add the Arabic.
6. Test as a guest, learner and admin, on desktop and phone.

It is done when every control changes the sequence, and the tests prove it.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 008.
