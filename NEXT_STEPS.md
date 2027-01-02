# Next steps

## Order of the two briefs

On 31 December 2026, the owner gave a new, large brief: [UPDATE_BRIEF.md](UPDATE_BRIEF.md). It begins only after the brief before it, [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md), is finished. So the Glossary, Tutorials, Chapters and Unlocks stay as they are until then. The new brief says not to push to GitHub.

## Exact next task

61 of 62 courses are complete. The last one is Unreal Engine 5 Blueprints. Unreal is not installed. The owner has to install it with an Epic account and accept its terms, and it needs a lot of space. Ask once, and go on with the rest meanwhile.

1. Make new courses towards 100, one after the other. Ideas that no course covers yet: pinball, a stealth game, an idle game, a typing game, a word or number puzzle, a space game with gravity, a first-person game (the recorder must not catch the real mouse). Then the gaps that are named below and in [REMAINING_TASKS.md](REMAINING_TASKS.md): lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in Unity.
2. For each course: projects first, then a program that plays them, then videos with English and Arabic subtitles, then `content/courses/<course id>.txt`. `node scripts/content-status.mjs` names every part that is missing.
3. Record the last task of Godot 4 Fundamentals again with a finished program. The export templates of Godot 4.8 are in `C:\dev\gs-media\godot-rec\templates`.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; Unreal is not installed), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Version 0.9.13 was published on 28 December 2026. The number 0.10.0 was never used. The next release needs a new yes from the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 105.
