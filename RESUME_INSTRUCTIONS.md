# Resume instructions

Use this when the owner says "Continue your job and start where you stopped."

1. Read this file, [PROGRESS.md](PROGRESS.md), [REMAINING_TASKS.md](REMAINING_TASKS.md) and [NEXT_STEPS.md](NEXT_STEPS.md).
2. Run `git status` and `git log -5`. The work is on the local branch `codex/stage6-mvp`.
3. Start at "Exact next task" in NEXT_STEPS.md. Do not rebuild finished parts.

## Rules from the owner

- Do not push, create repositories, publish releases, upload ZIP files or deploy until the owner clearly says so. Local commits are fine.
- No secrets, personal files or downloaded caches in commits or ZIP files. Run `gitleaks` before each commit.
- Do not replace the last good ZIP before the new one is checked. Make the new one beside it first.
- Do not claim that something is tested, built or supported unless it is.
- Ask before downloading anything other than project packages and the approved AI files.

## Two briefs

The first brief is summed up in [TASK_CHECKLIST.md](TASK_CHECKLIST.md). The second one, [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md), adds to it and has its own order in section 32. The current ZIP is `C:\dev\gs-checkpoints\Game-Development-Platform-Complete.zip`. Make and check a new one beside it before you replace it.

## Set up

```
pnpm install
pnpm dev
pnpm tauri dev
```

## Checks

```
pnpm exec tsc --noEmit
pnpm lint
pnpm test
pnpm build
pnpm e2e
pnpm content:check
node scripts/build-knowledge.mjs --check
```

In `src-tauri`, run `cargo test --lib`. Build with `VITE_UNLOCK_PRO_TESTING=false` before `pnpm e2e`.

## Test the AI in the real app

1. `pnpm build`, then `pnpm tauri build --debug --no-bundle --config tests/ai-smoke.tauri.json`. The second command reuses the last web build.
2. Copy `src-tauri/target/debug/game-dev-learning.exe` out of the build folder as `ai-smoke.exe`, and `dist-media` beside it as `media`. The build moves the videos from `dist` to `dist-media`, so run `pnpm build` again before browser tests.
3. `node scripts/native-ai-smoke.mjs <ai-smoke.exe> <screenshot folder> <2B model file>`

It uses its own data folder, `com.gamedev.learning.ai-smoke`, so real progress is safe.

## Record task videos in VS Code

```
node scripts/videos/vscode/record.mjs --try <task id>
node scripts/videos/vscode/record.mjs <task id>
node scripts/learning-content/build.mjs
node scripts/content-status.mjs
```

1. Write `scripts/videos/vscode/lessons/<task id>.mjs`. `files` is the project at the start, and `makes` the files that must exist at the end.
2. `--try` keeps a picture at each sentence in `C:\dev\gs-media\vscode-rec\out`. `--slot=2` lets a second one run at the same time.
3. A label in `v.click`, `v.show` or `v.point` makes a picture for the written step. They are listed in `scripts/videos/vscode/pictures.json`.
4. Watch every video before you commit it.

## Record task videos in Godot

```
node scripts/videos/godot/record.mjs --try <task id>
node scripts/videos/godot/record.mjs <task id>
node scripts/content-status.mjs
```

1. Write `scripts/videos/godot/lessons/<task id>.mjs`, or one file for a whole course like `gdscript-for-beginners.mjs`. Give each step of the task its number, in order. `makes` holds the scripts that must exist at the end.
2. `--try` works through the steps without recording. Do this until it passes. `--slot=2` lets another one run at the same time.
3. Record. Godot and the running game hand over their own pictures from windows beside the screen, so the computer can be used meanwhile.
4. Watch pictures from the whole video before you commit it.

One video takes about 1.5 minutes to record. The separate copy of Godot is in `C:\dev\gs-media\godot-rec`, so the owner's Godot settings and projects are not touched.

## Record task videos in Roblox Studio

```
node scripts/videos/roblox/record.mjs --try <task id>
node scripts/videos/roblox/record.mjs <task id> <task id>
node scripts/content-status.mjs
```

1. The owner allowed the helper plugin for the Luau course on 26 December 2026. Ask again before you record another course. The recorder puts `GameSproutRec.lua` into `%LOCALAPPDATA%\Roblox\Plugins` and removes it after each video. If a recording was stopped by force, delete this file.
2. The lessons are in `scripts/videos/roblox/lessons/`. Give each step of the task its number, in order. `makes` holds the scripts that must exist at the end, `prints` the lines that Output must have.
3. Studio starts again when it did not load all its menus. This is normal. One video takes about two minutes, and only one can run at a time.
4. Studio is closed by force on purpose: so it forgets the closed panels and the filter of the recording. It must only open places in `C:\dev\gs-media\roblox-rec`.
5. Never film the picture of the account at the top right or the name of the player. The recorder covers the first and writes "Player1" over the second. Do not print `player.Name` in a lesson.
6. Watch pictures from the whole video before you commit it.

## Where things are

| What                                | Where                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Assistant screens                   | `src/features/ai/`                                                                                                                                                                                                                                                                                                                                                                                                          |
| AI engine and downloads             | `src-tauri/src/ai.rs`                                                                                                                                                                                                                                                                                                                                                                                                       |
| Project folder, backups, undo       | `src-tauri/src/project_files.rs`                                                                                                                                                                                                                                                                                                                                                                                            |
| Fixes in several scripts            | `src/features/ai/project-fix.tsx`, `src/features/ai/related.ts`; model test `scripts/benchmark-pair-fixes.mjs`                                                                                                                                                                                                                                                                                                              |
| Fedora test machine                 | VirtualBox machine `gamesprout-fedora` and its files in `E:\gs-fedora`. Start it without a window, then use `ssh -F E:/gs-fedora/sshc vagrant@gs`. It only answers this computer. Keep the disk setting `discard` off: it made the machine hang                                                                                                                                                                             |
| Find and open software              | `src-tauri/src/software.rs`                                                                                                                                                                                                                                                                                                                                                                                                 |
| Visual Studio Code page, starters   | `src/features/vscode/`, `src-tauri/src/vscode.rs`; new projects are written by `project_create` in `src-tauri/src/project_files.rs`                                                                                                                                                                                                                                                                                         |
| Game Planner                        | `src/features/planner/`: `model.ts` is the format, `diagrams.ts`, `systems.ts` and `games.ts` the content, `lines.ts` finds the way of lines, `picture.ts` and `drawio.ts` make the files. The desktop app saves with `save_diagram` in `src-tauri/src/local_export.rs`                                                                                                                                                     |
| Large-world course                  | `scripts/learning-content/worlds.mjs` and `tutorials-worlds.mjs`; videos in `scripts/videos/godot/lessons/large-worlds-in-godot.mjs`. It uses the helpers of `optimize.mjs`. Record one task at a time                                                                                                                                                                                                                      |
| Subtitle course                     | `scripts/learning-content/captions.mjs` and `tutorials-captions.mjs`; videos in `scripts/videos/godot/lessons/subtitles-in-godot.mjs`. The film and its script are in `films/`. The subtitles of the Cinematics Lab are in `src/features/cinematics/subtitles.ts`                                                                                                                                                           |
| Character course                    | `scripts/learning-content/characters/` (Blender files), `characters.mjs` and `tutorials-characters.mjs`; videos in `scripts/videos/blender/lessons/`. Try the tasks in order, because each one goes on with the file of the one before                                                                                                                                                                                      |
| Animation course                    | Same folder of Blender files, with `a` before the task (`a1-s1.blend`); `animation.mjs` and `tutorials-animation.mjs`; videos in both `lessons/animation-in-blender-and-godot.mjs`. `start-animation.py` makes the first file and `mo.py` the second figure. Record the lessons 9 and 10 one at a time, because they show measured times                                                                                    |
| Model course                        | `scripts/learning-content/props/` (Blender files, `start.py` and `tree.py`), `props.mjs` and `tutorials-props.mjs`; videos in both `lessons/model-and-texture-optimization.mjs`. Record the Godot tasks one at a time, because they show measured numbers                                                                                                                                                                   |
| Godot 4 Fundamentals                | `scripts/learning-content/first-game.mjs` (projects of the lessons 4 to 8) and `tutorials-first-game.mjs`; videos in `scripts/videos/godot/lessons/godot-4-fundamentals.mjs`. For panels that ask Windows for the mouse, such as tiles, use the step `touch` instead of `click`                                                                                                                                             |
| Blender for Games                   | `scripts/learning-content/crate.mjs` and the folder `crate` (the Blender file after each task), `tutorials-blender.mjs`; videos in `scripts/videos/blender/lessons/blender-for-games.mjs` and `scripts/videos/godot/lessons/blender-for-games-7-s2.mjs`. Each task begins with the file of the one before, so after a change film all later tasks in order                                                                  |
| Physics in Godot                    | `scripts/learning-content/physics.mjs` (projects) and `tutorials-physics.mjs`; videos in `scripts/videos/godot/lessons/physics-in-godot.mjs`. The numbers in the texts were measured by running the projects without a window                                                                                                                                                                                               |
| Cutscenes in Godot                  | `scripts/learning-content/cutscenes.mjs` (projects) and `tutorials-cutscenes.mjs`; videos in `scripts/videos/godot/lessons/cutscenes-in-godot.mjs`. The sounds of the star are in `sounds.mjs`                                                                                                                                                                                                                              |
| Shaders & VFX                       | `scripts/learning-content/shaders.mjs` (`files(task, end)`) and `tutorials-shaders.mjs`; videos in `scripts/videos/godot/lessons/shaders-vfx.mjs`. `C:\dev\gs-media\godot-rec\sh.mjs <task>:end` with `s1.gd` plays a project in a real window and keeps pictures, and `grid.sh` puts them side by side                                                                                                                     |
| Tilemaps & World Building           | `scripts/learning-content/tilemaps.mjs` (`files(task, end)`) and `tutorials-tilemaps.mjs`; videos in `scripts/videos/godot/lessons/tilemaps-world-building.mjs`. The step `paint` of `rec.gd` paints in the TileMap and TileSet panels. `C:\dev\gs-media\godot-rec\m4.gd` with `sh3.mjs` prints world 1 as a map, to find places for clicks                                                                                 |
| Boss Battle Design                  | `scripts/learning-content/boss.mjs` (`files(task, end)`) and `tutorials-boss.mjs`; videos in `scripts/videos/godot/lessons/boss-battle-design.mjs` with the step `duel` of `game.gd`, which plays the fight. `C:\dev\gs-media\godot-rec\boss.mjs <task>:end` plays a project, and `b5.mjs` measures the numbers                                                                                                             |
| Puzzle Game Design                  | `scripts/learning-content/puzzle.mjs` (levels and `files(task, end)`) and `tutorials-puzzle.mjs`; videos in `scripts/videos/godot/lessons/puzzle-game-design.mjs`. `C:\dev\gs-media\puzzle\sol.mjs` solves a level outside of Godot, and `all.mjs <task>:end` plays a project                                                                                                                                               |
| Roguelike Dungeons                  | `scripts/learning-content/roguelike.mjs` (`files(task, end)` writes each version of the game) and `tutorials-roguelike.mjs`; videos in `scripts/videos/godot/lessons/roguelike-dungeons.mjs`. The step `delve` in `game.gd` plays with real keys. `C:\dev\gs-media\rogue\unit.mjs` checks 1,000 dungeons, and `bal.mjs` compares numbers with the program that plays                                                        |
| Inventory & Crafting                | `scripts/learning-content/inventory.mjs` (items, scripts, scenes and projects) and `tutorials-inventory.mjs`; videos in `scripts/videos/godot/lessons/inventory-crafting.mjs`. The steps `carry`, `right`, `point` and `walk` in `game.gd` use the game with a drawn mouse. `C:\dev\gs-media\bag\all.mjs <task>:end` plays a project, and `unit.mjs` checks the rules of the bag                                            |
| Level Design 101                    | `scripts/learning-content/level-design.mjs` (maps, projects and `builder.gd`) and `tutorials-level.mjs`; videos in `scripts/videos/godot/lessons/level-design-101.mjs`. `draw()` makes a map from pieces. The step `runner` in `game.gd` plays a level. `C:\dev\gs-media\level\all.mjs <task>:end` plays it without a picture, and `measure.mjs` compares two versions                                                      |
| Game Design Basics                  | `scripts/learning-content/game-design.mjs` (projects) and `tutorials-design.mjs`; videos in `scripts/videos/godot/lessons/game-design-basics.mjs`. The step `feed` in `game.gd` plays the mouse. `C:\dev\gs-media\design\all.mjs <task>:end` plays a project without a picture and prints what happened, and `fair.mjs` compares the cat with and without its warning                                                       |
| Multiplayer in Godot                | `scripts/learning-content/multiplayer.mjs` (projects) and `tutorials-multiplayer.mjs`; videos in `scripts/videos/godot/lessons/multiplayer-in-godot.mjs`. `windows: 2` films two windows, with the steps `game`, `game2` and `both`. All tasks use port 7000, so record one at a time. `C:\dev\gs-media\net\all.mjs <task>:end` runs a project in two windows without a picture, and prints what each one knows             |
| Plan Your Game                      | `scripts/learning-content/planning.mjs` (downloads), `plans/` (diagrams saved while filming) and `tutorials-planning.mjs`; recorder in `scripts/videos/planner`. It films the build in `dist`, so run `pnpm build` first. `record.mjs --try <tasks>` works without filming. A task can begin with the diagram of another one, and then waits for it                                                                         |
| Complete courses                    | `content/courses/<course id>.txt`; the format stands at the top of `src/features/learning/course.ts`, which also checks it. Pages: `src/features/learning/course-page.tsx`. A course needs a video for every task first. `node scripts/content-status.mjs` names what is missing                                                                                                                                            |
| Glossary                            | `content/glossary/*.txt`, one line for each term; the format stands at the top of `scripts/glossary.mjs`. Pictures: `scripts/learning-content/term-pictures.mjs`, diagrams: `scripts/art/make-terms.mjs`. Page and underlined words: `src/features/learning/terms.tsx`. Run `node scripts/seed.mjs` and `pnpm content:build` after a change                                                                                 |
| Audacity course                     | `scripts/learning-content/audacity.mjs` (sounds from numbers), `audacity/` (sounds made in the videos) and `tutorials-audacity.mjs`; recorder in `scripts/videos/audacity`. Run `record.mjs --try` first: it also measures the zoom that the film needs. Its copy of Audacity and `template.cfg` are in `C:/dev/gs-media/audacity-rec`                                                                                      |
| Optimization course                 | `scripts/learning-content/optimize.mjs` (projects, with the label that shows the numbers) and `tutorials-optimize.mjs`; videos in `scripts/videos/godot/lessons/optimization-in-godot.mjs`. Record one task at a time: `node scripts/videos/godot/record.mjs --slot=1 <task>`                                                                                                                                               |
| Sound course                        | `scripts/learning-content/sounds.mjs` makes all sounds, `sound.mjs` the projects, `tutorials-sound-godot.mjs` the lessons; videos in `scripts/videos/godot/lessons/sound-in-godot.mjs`. With `sound: true` the recorder keeps what the game plays and puts it into the video. Godot runs with its Dummy sound driver, so the speakers stay silent. `hear.sh` in `C:\dev\gs-media\godot-rec` lists when a video can be heard |
| Hitbox course                       | `scripts/learning-content/hitboxes.mjs` and `tutorials-hitboxes.mjs`; videos in `scripts/videos/godot/lessons/hitboxes-in-godot.mjs`. `play.mjs hitboxes <task>-start "Space:0.1 wait:1"` plays a project with keys. The lab part is `src/features/physics/hits.tsx` with `hit-model.ts` and `hit-lessons.ts`                                                                                                               |
| 3D lighting course                  | `scripts/learning-content/light-3d.mjs` and `tutorials-light-3d.mjs`; videos in `scripts/videos/godot/lessons/3d-lighting-in-godot.mjs`. `proto.mjs light-3d <task>` draws the planned scenes, `made.sh` the recorded ones                                                                                                                                                                                                  |
| 2D lighting course                  | `scripts/learning-content/light-2d.mjs` (pictures, scenes, scripts) and `tutorials-light-2d.mjs`; videos in `scripts/videos/godot/lessons/2d-lighting-in-godot.mjs`. `C:\dev\gs-media\godot-rec\proto.mjs light-2d <task>` draws the scenes at the start and at the end                                                                                                                                                     |
| Free resources                      | `content/resources.json`, page in `src/features/resources/`                                                                                                                                                                                                                                                                                                                                                                 |
| Physics, Animation, Cinematics Labs | `src/features/physics/`, `src/features/animation/`, `src/features/cinematics/`: `model.ts` works out the movement, `lessons.ts` holds the text. Shared parts are in `src/features/workspace/`                                                                                                                                                                                                                               |
| Courses                             | `content/paths.txt`, then `node scripts/seed.mjs`; tasks in `scripts/learning-content/`, then `pnpm content:build`. `engines` on a lesson limits it to those engines (see `tutorials-gamemaker.mjs`)                                                                                                                                                                                                                        |
| VS Code course                      | `scripts/learning-content/tutorials-vscode.mjs`, its code in `vscode-code.mjs`, videos in `scripts/videos/vscode/`. Recordings use `C:\dev\gs-media\vscode-rec` and make `C:\dev\Projects` again each time                                                                                                                                                                                                                  |
| Roblox test place and pictures      | `C:\dev\gs-media\roblox`                                                                                                                                                                                                                                                                                                                                                                                                    |
| GameMaker test game and pictures    | `C:\dev\gs-media\gamemaker` (`make-game.mjs`, `run.sh`, `crop.ps1`)                                                                                                                                                                                                                                                                                                                                                         |
| Clickteam test game and pictures    | `C:\dev\gs-media\clickteam` (`game\CoinHunt.mfa`, `crop.ps1`)                                                                                                                                                                                                                                                                                                                                                               |
| Blender test files and pictures     | `C:\dev\gs-media\blender` (`run.sh` uses its own settings and temp folder; never start Blender without them), engine tests in `C:\dev\gs-media\unity\GameSproutCrate` and `C:\dev\gs-media\godot\GameSproutCrate`                                                                                                                                                                                                           |
| Own-engine test programs            | `C:\dev\gs-media\ownengine` (`build.sh` builds the six lessons, `check\check.exe` plays them). Start Visual Studio with `/RootSuffix` and a new name to keep the owner's settings out of it                                                                                                                                                                                                                                 |
| Short videos                        | `public/tours`, made by `scripts/tours/record.mjs` (needs ffmpeg and a running preview)                                                                                                                                                                                                                                                                                                                                     |
| Figma design system                 | `design/design-system/README.md` says how to measure the app and draw the page again                                                                                                                                                                                                                                                                                                                                        |
| Assistant settings and usage counts | `src/features/ai/settings.ts`, `src/features/admin/assistant-admin.tsx`, `src-tauri/src/ai_usage.rs`, and the rules in `src-tauri/src/local_content.rs`                                                                                                                                                                                                                                                                     |
| Saved chats                         | `src-tauri/src/ai_chats.rs`, `src/features/ai/chats.ts`, `src/features/ai/saved-chats.tsx`                                                                                                                                                                                                                                                                                                                                  |
| Plans, prices and features          | `src/features/pro/plans.ts`, admin form in `src/features/admin/plans-editor.tsx`                                                                                                                                                                                                                                                                                                                                            |
| Interface languages                 | `src/i18n/`; add Arabic for every new `tr()` text                                                                                                                                                                                                                                                                                                                                                                           |
| Guides and errors                   | `content/ai/`, then run `pnpm ai:knowledge`                                                                                                                                                                                                                                                                                                                                                                                 |
| Models for testing                  | `C:\dev\gs-ai` (not in Git or the ZIP)                                                                                                                                                                                                                                                                                                                                                                                      |
| Figma source files                  | `C:\dev\gs-media\figma`                                                                                                                                                                                                                                                                                                                                                                                                     |
| Checkpoint ZIP files                | `C:\dev\gs-checkpoints`                                                                                                                                                                                                                                                                                                                                                                                                     |

Internal names such as `com.gamedev.learning` and `game-dev-learning` are kept on purpose, so that updates and saved progress keep working.
