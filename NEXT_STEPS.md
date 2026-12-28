# Next steps

## Exact next task

Complete the course about multiplayer. Its category has no complete course yet, and Godot has a recorder.

1. Look at the lessons of Multiplayer Basics in `scripts/learning-content/tutorials-net.mjs`. Decide whether they get videos in Godot, or whether a new course Multiplayer in Godot is clearer, with 8 lessons and two tasks each.
2. Plan the lessons: a server and a client on one computer, joining, a player for everybody, moving without cheating, calls between computers, positions that arrive late, hits decided by the server, and leaving or losing the connection. End with a small game for two.
3. Two copies of the game have to be filmed beside each other. `film.mjs` can already put windows on top of the picture. Use only this computer (127.0.0.1), and no other server.
4. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing.
5. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program.

Seven other categories have no complete course either: fundamentals, programming, Unity, Unreal, GameMaker, Clickteam and publishing. [COURSE_STATUS.md](COURSE_STATUS.md) shows them. The engines among them need their own recorder.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 078.
