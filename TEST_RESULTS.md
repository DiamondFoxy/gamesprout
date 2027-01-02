# Test results

Run on 1 January 2027, on Windows 11 with a Ryzen 9 7900X, 127 GB of memory and an RTX 5070 Ti.

| Check                                 | Result                                                                                                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| TypeScript, ESLint, Prettier          | Pass                                                                                                                                                                                                         |
| Unit tests (Vitest)                   | 1,809 passed                                                                                                                                                                                                 |
| Rust tests                            | 65 passed                                                                                                                                                                                                    |
| Rust test with a real model           | 1 passed on Windows, also with a fixed form                                                                                                                                                                  |
| Browser tests, desktop and phone size | 2,130 passed (one of them only when repeated, see checkpoint 105). 48 skipped: some need a live server, some because the feature is not on phones, 16 because they need a finger, 1 because it needs a mouse |
| Relay tests                           | 5 passed                                                                                                                                                                                                     |
| Lesson structure check                | Pass                                                                                                                                                                                                         |
| Search for the right guide            | 25 of 25                                                                                                                                                                                                     |
| Secret scan of the web build          | Nothing found                                                                                                                                                                                                |

**Real Windows app** (`scripts/native-ai-smoke.mjs`, debug build with its own data folder)

Passed: download 564 MB, cancel, check and unpack, start on the graphics card, switch models, show a guide, answer, stop, refuse an off-topic question, explain an error, find 10 installed programs, close the app with no AI process left, and kill the app with no AI process left.

Also passed with a test project: suggest a fix with the Standard model, compare, apply, keep Windows line endings, refuse to undo over newer work, undo, and refuse three paths outside the project. The real Windows folder dialog was tested separately. It accepted a project folder and refused the whole user folder.

In checkpoint 011 this test failed in two of its first four runs. In the failure with a full log, the small model gave a one-sentence answer before the test pressed Stop. The other run ended on the same page, but its log was incomplete. The test now asks a question with a long answer, and it passed three times in a row.

**Nine games in Godot: Stealth, Idle, Pinball, Typing, Falling Sand, Gravity, Cooking, Factory and Snake** (checkpoint 105)

- All 32 stages of each of the nine projects were started in Godot without an error.
- A program played each finished game: 24 nights in the museum, two caves of 40 minutes, four games of pinball, typing at four speeds, a cup that had to be filled, 60 new skies, days in both kitchens, a whole juice line, and 36 gardens.
- These programs and the recordings found mistakes that were then repaired: a level of the gravity game that could not be solved, a search for new skies that never ended after four seconds, a board on which nobody could go on cutting, and a computer that ran in circles through a hole.
- Pictures from all 144 videos were looked at. About 25 of them were recorded again, because the picture did not show what the subtitle said, or because a check in the recording failed.
- Full browser run: one group of videos on the desktop stopped at its limit of 30 seconds, while a Windows build was running. Alone, it passed three times in 13 seconds each. All other 2,129 tests passed in the first run.
- The check of the real Windows app passed.
- Not tested: these games on macOS, Linux, a phone or with a gamepad, and their balance with real players.

**Eight games in Godot: Endless Runner, Fishing, Point-and-Click Adventure, Match Three, Turn-Based Tactics, Village Builder, 2D Platformer and Survivor** (checkpoint 104)

- All 32 stages of each of the eight projects were started in Godot without an error.
- A program played each finished game: six towns of the runner, clever and greedy fishing, the whole story of the clock, 72 days at the market, six battles, one village up to the dam, three levels of the platformer, and rounds of the survivor game with dodging and with standing still.
- These programs found mistakes that were then repaired, among them a crash when two stars are swapped, and ponds without a floor.
- Pictures from all 128 videos were looked at. Some were recorded again, for example ten in which a fish swam through the air because of the recorder, and two whose buttons were not connected by the lesson.
- Full browser run: one test for the offline copy stopped at its limit of 30 seconds while a Windows build and many browsers were running. Alone, it passed after 4.6 seconds. All others passed in the first run.
- The check of the real Windows app passed.
- Not tested: these games on macOS, Linux, a phone or with a gamepad, and their balance with real players.

**Farming Game, Dialogue and Quests, and Rhythm Game in Godot** (checkpoint 103)

- All 32 stages of each of the three projects were started in Godot without an error.
- Programs played the finished games: five plans for a farm, the harbor story in the kind and in the rude way, and the song in time, 80 milliseconds late and without pressing anything.
- Pictures from all 48 videos were looked at. All farm videos were recorded a second time because a frame showed the wrong cell, and ten rhythm videos because a word covered the notes.
- The full browser run passed in one go with 1,770 tests and no failure, and so did the check of the real Windows app.
- Not tested: the three games on macOS, Linux or a phone, and the correction for late speakers with real wireless headphones.

**Tower Defense, Racing Game and Card Game in Godot** (checkpoint 102)

- All 32 stages of each of the three projects were started in Godot without an error, and programs played the finished games. The balance of the tower and card games was measured this way and then changed.
- The ends of all 48 videos were looked at, and each video checks the running game with its own questions.
- Every Godot download was checked for a start scene. Seven older downloads had none, so F5 showed an error. They are repaired, and a unit test now guards this.
- Full browser run: 1,674 tests passed, and 32 stopped at their limit of 30 seconds. 30 of these play videos, and 2 stopped while the browser closed. Too many programs ran at the same time (13 browsers and a Windows build). The same 32 tests were repeated without any change on a quiet computer, and all passed. They were not run again together with all others.
- The check of the real Windows app passed.
- Not tested: the three games on macOS, Linux or a phone.

**Clickteam Fusion Starter, Your First Game Jam, Roblox Studio Starter and 3D Adventure in Godot** (checkpoint 101)

- Pictures from all 64 videos were looked at, and all files were decoded without a fault.
- After each Roblox recording, the scripts in Studio were compared with the plan, letter by letter. A program played the climbing game with real jumps: four platforms, five coins, the lava, the checkpoint, the gate and the clock.
- Roblox was recorded more than once: the first places had no shadows, and in two videos the player did not reach the gate although the recorder reported success. The recorder now fails in such a case.
- The forest game was played by a program with real keys: all mushrooms, the kettle, the stones, the bear, saving, loading and a new round.
- The jam game was played as a Windows program and in a browser.
- The full browser run passed with 1,642 tests, and so did the check of the real Windows app.
- Not tested: Roblox Studio for Mac, a published Roblox game, the forest game on macOS or Linux, other editions of Clickteam Fusion, and the jam game on macOS, Linux or a phone.

**GameMaker Starter** (checkpoint 100)

- Pictures from all 16 videos were looked at, and all files were decoded without a fault. After each recording, the code and the room that GameMaker had saved were compared with the plan, letter by letter.
- The code of every task was also played by a small program inside of the game: walking, diagonal speed, collecting, the camera, a hit, the goal, the restart and the best time.
- The full browser run passed with 1,562 tests, and so did the check of the real Windows app.
- Not tested: GameMaker on macOS or Linux, other versions of GameMaker, and exporting a game.

**Unity 3D Third-Person Game** (checkpoint 099)

- Pictures from all 16 videos were looked at, and all files were decoded without a fault. While recording, the running game was asked whether Bolt really walks, jumps, rides, comes back, is caught and wins.
- The lengths of all Unity videos were compared with their subtitles. One video of Unity 2D Starter Path in checkpoint 098 was wrong (Count and show: subtitles 3.6 seconds early, end missing). It is corrected.
- In five videos, two names of keys were on top of each other for a moment. They were put together again.
- The full browser run passed with all 1,542 tests at the first try, and so did the check of the real Windows app. Before it, one new test was corrected that was written wrongly.
- Not tested: Unity on macOS or Linux, other versions of Unity, and playing with a gamepad.

**Unity 2D Starter Path** (checkpoint 098)

- Pictures from all 16 videos were looked at, and all files were decoded without a fault. While recording, the running game was asked whether Bolt really walks, jumps, collects, gets hurt and wins. The last video starts the finished Windows program.
- The first full browser run found a real mistake in the app: a long label on a picture made a lesson too wide on a phone of 360 pixels. Long labels now begin further left. All 16 pages of the course were measured at this width.
- Many tests used the old first lesson, which showed four engines. They now use the first lesson of Godot 4 Fundamentals. Some expected sentences and numbers of the old lessons, and were corrected.
- After the correction in the app, all tests ran again. 1,520 browser tests passed. One of them (on two screen sizes) was corrected after this run, and passed on its own with a new web build. The check of the real Windows app passed.
- Not tested: Unity on macOS or Linux, other versions of Unity, and the finished game on another computer.

**Multiplayer Basics** (checkpoint 097)

- Pictures from all 16 videos were looked at, and all files were decoded without a fault. In the first try, the video about fair hits sometimes showed a hit where a miss was planned, because the other duck came back in time. It now waits for the right moment, which was right in 12 of 12 runs.
- All 32 versions of the project ran without an error. The network test was run with 40 different kinds of bad luck, and each round ended with the same result for both players.
- The build found that 14 videos put several written steps into one sentence. They were recorded again, and now each step has its own sentence and picture.
- ESLint found an unneeded character in a file of checkpoint 096 and two unused names. That checkpoint was saved with this mistake, because its result was overlooked. The mistake had no effect in the app. It is corrected, and the test script now reports it loudly.
- After that, the full browser run passed with all 1,496 tests at the first try, and so did the check of the real Windows app.
- Not tested: a real network between two computers. The course does not use one.

**Optimization & Performance** (checkpoint 096)

- Pictures from all 16 videos were looked at, and all files were decoded without a fault. The first recordings had mistakes: eleven files were larger than 5 MB, because thousands of bees move, and in two videos the yellow frame marked lines below the visible part of the page. The recorder now fits large files, and rolls to the lines first.
- One claim was wrong. Lists that are used again did not make the step shorter in two of four measurements, so the lesson now says that the time stays about the same, and what the real gain is.
- The unit tests found that the right answer was too often the longest one. Wrong answers of the new course were made as long as the right ones, and the limit of the test stays.
- After that, the full browser run passed with all 1,478 tests at the first try, and so did the check of the real Windows app.
- Not tested: the speed on a slow computer or on a phone. The slow computer in the last lesson is only pretended.

**2D Game Art & Animation** (checkpoint 095)

- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. Two were made again. In lesson 6, the wrong bone was chosen, because the list had moved. In lesson 7, the recording stopped twice: Godot 4.8 has three kinds of repeating, and one click chose “back and forth”. The text now says that it takes two clicks.
- The first build stopped, because the videos stood in the list of another program. The test script now stops at once when a build fails.
- The quick browser tests found a test that expected the final project to be visible without the paid plan. The unit tests found one that took the first task and expected Unity in it. Both tests were corrected, not the app.
- After that, the full browser run passed with all 1,456 tests at the first try, and so did the check of the real Windows app.
- Not tested: other versions of Godot, and drawing with a pen.

**Intro to Pixel Art** (checkpoint 094)

- All pages of all 16 projects were opened in a browser at the start and at the end of each task, without an error. The notes at the starts are the ones that the lessons talk about.
- In Pixel Desk, copying a frame, deleting it and undo were tried, and copying the text when the browser does not allow the clipboard. The sheet was saved as a PNG file with 112 × 16 pixels.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. The first one was recorded again, because the figure was not painted in the order that the text says.
- The first full browser run found a lesson that the search did not find with “sprite sheet”, and a test of Multiplayer Basics that expected a fixed question. Both were repaired, and the second full run passed with all 1,432 tests. The check of the real Windows app passed, too.
- Not tested: painting with a pen or a finger, and the sheet inside an engine.

**Publishing & Monetization** (checkpoint 093)

- All pages of the release kit were opened in a browser at the start and at the end of each task. The starts show the notes that the lesson talks about, and the ends show none. The package was packed and unpacked with the two commands on Windows, and the game was played from it.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. The one about the first repair was recorded again, because the moth ended in a corner, which looked like the mistake that was just repaired.
- The full browser run passed with all 1,406 tests at the first try, and so did the check of the real Windows app.
- Not tested: a real store, real buyers, and the packing commands for macOS and Linux.

**Building a Game Dev Portfolio** (checkpoint 092)

- All 16 finished websites were opened in a browser, with every page. None of them reported an error or a missing file, and the check of lesson 8 finds nothing on any page. On a width of 375, nothing sticks out.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. All of them were recorded twice: in the first version, the end of long lines was outside the screen, so word wrap is on now.
- The browser of Visual Studio Code refused the film in 3 of 7 trials, and played it when it was loaded again. The lesson tells learners to load the page again. Other browsers were not tried.
- Not tested: Safari, Firefox, a screen reader, a real phone, and printing on paper.

**Both courses together** (checkpoint 092)

- The first run of the unit tests found that the plan of the C# course named two diagrams that did not exist. They were drawn.
- In the first full browser run, 16 tests failed: eight, on two screen sizes. Most were mistakes of the tests: they opened the Portfolio course without the paid plan that it belongs to, looked for a line of code in the wrong task, or expected words that a locked lesson does not show in the search. Two showed real gaps: the Arabic search did not know the word for reading, and the lesson about unit tests never used that name. Both were corrected.
- The second full run passed with all 1,384 tests, and so did the check of the real Windows app.

**C# for Game Developers** (checkpoint 092)

- All 16 finished projects and the project with the two mistakes on purpose were built and started with .NET 11. The game was played with prepared answers and keys, also with wrong ones, a file that is broken, and a walk over the edge.
- Each order of the four letters was calculated. In lesson 6, 9 of 24 orders deliver everything, and only one of them gets all 75 points. In lesson 8, the best one leaves 7 energy.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. The first one was recorded again, because a line in the terminal was broken.
- Not tested: macOS and Linux, and older versions of .NET.

**Build Your Own Engine** (checkpoint 091)

- All 32 projects were opened in a browser, and none of them reported an error. A test player walked through the versions that have a level, and reached the gate each time. On a computer that is made slow on purpose, the sheep jumps exactly as high as on a fast one (92 and 92), and before that lesson it does not (95 and 72). A key that is held gives one jump. A missing picture is named on the field. A level from the editor is still there after the page is loaded again. The second game was played ten times in a row and reached 4 points each time.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. Three failed at first, because the test player could not find its way or a button had another name. It was corrected, and they were recorded again.
- In the first full browser run, eight tests failed: one test, for four kinds of user, on two screen sizes. The cover of the course still pointed to an old photo that is gone. It was corrected. The 28 tests of that file and of the course passed after that, so all 1,340 tests have passed, but the other 1,312 were not run again after this small change.
- The check of the real Windows app passed.
- Not tested: Safari, Firefox, and whether beginners can follow the speed of the lessons.

**Enemy AI & Behavior Trees** (checkpoint 090)

- All 32 projects were started, and none of them reported an error of its scripts. A test player played 14 nights with each level. The geese caught it in 1 to 3 nights with easy, 3 to 7 with normal, and 8 to 11 with hard. These are numbers of a simple test player. A person plays differently.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. In the first recording, the editor showed an empty grey garden, so all 16 were made again. After that, six were recorded once more: in five, a goose never showed the state that the text talks about, and in one the raccoon was caught three times while the text said to run. The recorder now stays in front of the goose until it is sure.
- The video of the last task was larger than the 5 MB that a test allows. It was compressed again, and its code is still easy to read.
- The first run of the unit tests found that, and a term in the chapter plan that has no page. Both were corrected, and the second run passed.
- In the first full browser run, four tests failed: two, on two screen sizes. One opened the course without the paid plan that it belongs to, so the test was corrected. In the other, an Arabic search for “find a path” did not lead to the lesson about it, so the summary of the lesson was improved. The second full run passed with all 1,330 tests, and so did the check of the real Windows app.
- Not tested: whether people find the three levels fair.

**Game Audio Basics** (checkpoint 089)

- All 32 projects were started, and none of them reported an error of its scripts. A test player kneaded, baked and sold, and measured how loud each moment is. Rush hour goes 3.2 dB above the limit at first, and stays 5.4 dB below it after the repair. The filter makes the oven 19 dB quieter at the pitches of the bell, and leaves its deep hum alone.
- The check of lesson 8 finds one sound that is 21 dB too quiet, and one that comes 0.30 seconds late. After the import settings are changed, all four are good.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. Each one has sound. Two were recorded a second time: in one the meter was red for too short a time to see, and in the other a panel covered the code.
- The database tests did not start in time in one run, while the videos were decoded beside them. Alone, and in the next full run, all unit tests passed.
- In the first full browser run, ten tests failed: five searches, on two screen sizes. They looked for old lessons that are gone, and the search did not lead to the lessons that teach the same today. The summaries and the Arabic words were improved, and the tests now ask for the new lessons. The second full run passed with all 1,318 tests, and so did the check of the real Windows app.
- Not tested: the small speaker of a real phone, and the judgement of a person who mixes sound.

**Mobile Game Development** (checkpoint 088)

- All 32 projects were started, and none of them reported an error of its scripts. A test player drifted down the river, left the game and came back, closed it and went on, and changed between three phones. In the project for lesson 5, Godot warns about two signals and a parameter that are not used until the learner has written the code.
- The check of lesson 8 finds 12 problems with the low buttons, and none after the repair. The menu draws about 1 picture a second instead of more than 200. With the simulated warm phone, a picture takes about 30 ms, and 16.7 ms again after the lights became fewer.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. The first five were recorded a second time, because the recorder itself had caused a warning in the editor. In another one, the round ended before the lights became fewer, so it was made again, too.
- The recorder sometimes waited for a game that had overlooked the first question. It now looks at what was done, and not at what was asked.
- The full browser run, in four parts beside each other, passed with all 1,302 tests at the first try. The check of the real Windows app passed.
- Not tested: a real phone, vibration, the safe area of a real screen, and a finished Android app.

**UI/UX for Games** (checkpoint 087)

- All 32 projects were started without a window, and none of them reported an error or a warning of its scripts. Controller, finger, own keys after a restart, other window shapes and the largest text were tried in the finished game with input events from a script.
- Pictures from the start to the end of all 16 videos were looked at, and all files were decoded without a fault. Two were recorded again, because a click at the end of a slider had missed it.
- With the largest text and the high buttons for touch, the settings were 14 pixels higher than the screen. The panel has a smaller edge now.
- The full browser run, in four parts beside each other, passed with 1,286 tests. Two failed, one test on desktop and phone: it opened the course with a free account, although the course belongs to the paid plans. The test was corrected, and passed with the other tests of the course.
- The check of the real Windows app passed.

**Tilemaps & World Building** (checkpoint 086)

- All 32 projects were started without a window, and none of them reported an error or a warning of its scripts.
- Pictures from the start to the end of all 16 videos were looked at. Five were recorded again. In one, the player was in another place than planned, so no tree was cut and no bridge was built.
- The search did not find the lesson about terrains with the word "autotile". Now it does. Two Arabic searches for the course were added to the tests.
- The full browser run passed with 1,275 tests, in four parts beside each other. One test was added after it, for the repair below, and the 350 tests that touch the assistant were run again and passed.
- The check of the real Windows app failed once: after a change to code, the Undo button was missing. The record on the disk was correct. The likely cause is that a virus scanner held the new file for a moment, and the app left the change out of its list. It could not be repeated: 8,144 changes in a test and 691 in the app were all listed. The app waits for a held record now, and always shows the change that it has just made. New tests hold the record on purpose and leave the change out of the list.

**Shaders & VFX** (checkpoint 085)

- All 32 projects were started in a real window and played with keys. None of them reported an error of its scripts or shaders.
- Pictures from the start to the end of all 16 videos were looked at. One video was made again: a click had hit the version label of Godot. The recorder refuses that now.
- The full browser run had two failed tests (one test, on both screen sizes) and one part that reached its time limit. Both failures had the same cause: the test expected that guests may open this course, but it belongs to the plans. The tests check both now, that it is closed for guests and free learners, and open for Pro and for admins. The changed tests and the ones that were cut off were run after that, and passed. The whole run was not repeated.
- The Arabic search did not find the course at first, because its new description did not say "visual effects". Now it does.
- The debug build of the Windows app could not be linked: with all videos inside, its library was larger than 4 GB. The test is built like the released app now, with the lesson files beside the program, and passed.

**Boss Battle Design** (checkpoint 084)

- All 32 projects were started, and none of them reported an error or a warning of its scripts.
- The check of the last lessons tries every way out from 67 places. In the finished game, none of the four attacks catches anybody without a way out. Before the last task of lesson 6, the fist did so everywhere, the spear in 16 places and the falling rocks in 3.
- The test player won 16 to 21 of 100 fights with 1,000 health, and 47 to 62 with 600. A fight takes about 35 seconds then.
- Pictures from the start to the end of the videos were looked at. Three things were repaired, and all videos were recorded again: a fist that vanished before anybody could see it, rocks that came too rarely, and a warning of Godot.
- All 1,241 browser tests passed. The words "telegraph" and "boss phase" did not find the course at first. Now they do.
- The check of the real Windows app found an old mistake: when somebody pressed Play while the app was still loading a video, nothing happened. The app remembers it now. The check presses Play at once since then, and passed. After this repair, all browser tests that play videos or use the planner were run again, and passed.

**Release 0.9.14** (2 January 2027)

- Every test of the code passed on GitHub for checkpoint 105.
- The signed setup and the portable ZIP were started on a Windows machine of GitHub: 13,114 lesson files are there, every tenth one was compared by its size, a video plays, and jumping in it works. The first try failed, because the window for the first account opened a moment after the lesson. The test opens the lesson again now.
- The signed APK showed a lesson and played its video on a virtual phone with Android 14. The `.deb` and the AppImage did the same on Ubuntu 24.04, and the `.deb` on 22.04.
- All 17 published files have the same checksums as the built ones.

**Release 0.9.13**

- The signed setup and the portable ZIP were started on a Windows machine of GitHub: 5,190 lesson files are there, every tenth one was compared by its size, a video plays, and jumping in it works.
- The signed APK showed the pictures of a lesson and played its video on a virtual phone with Android 14.
- The `.deb` did the same on Ubuntu 22.04 and 24.04, and the AppImage on 24.04.
- Before that, all 1,227 browser tests passed with the new video player, and 64 Rust tests.

**Puzzle Game Design** (checkpoint 083)

- All levels were solved by two programs that were written separately, one in Godot and one outside of it. Both found the same number of steps for each of the ten levels.
- All 32 projects were started, and the finished ones were played with real keys.
- Found and repaired while testing: the first level with ice could be solved in the same way without any ice, so it was replaced, and one level had a row that was too short.
- Measured for the last lesson: drawing and judging 200 rooms takes one to two seconds, and gives levels with about 30 steps.
- Pictures from the start to the end of all 16 videos were looked at. All of them match their words.
- The tests on GitHub (Ubuntu, for checkpoint 082) passed 1,208 of 1,211 browser tests. In three, the name in the top bar was cut, because letters are wider there. The bar has more room now: 24 pixels in a window of 320, and 128 in one of 768 with large text.
- The Windows build failed when the disk was full, and left broken files of its own. These were removed, and it builds without the additional cache of Rust now, which takes several gigabytes less.
- The full run was made twice. Before the change of the top bar, all 1,227 browser tests passed. After it, 1,226 passed, and one stopped because the disk was full. It was repeated twice, and passed. The Rust tests and the check of the real Windows app passed.

**Roguelike Dungeons** (checkpoint 082)

- 1,000 dungeons on four depths were checked without a window: every cell can be reached, the stairs are on the farthest cell and at least 15 steps away, there is always a potion, no monster stands beside the start or on another one, and the same number builds the same dungeon again.
- Measured for the lesson about luck: without help, 82 of 1,000 dungeons have no potion, and with it none.
- Measured for the last lesson, with 100 runs of the program: with the first curve, 62 were won, and 14 ended on depth 1. With the new one, 67 were won, none ended on depth 1, and 9 on depth 4.
- Found and repaired while testing: pictures were loaded from the disk for each cell and each step, which was very slow, and dark cells could be seen against the background.
- Pictures from the start to the end of all 16 videos were looked at. Three were made again: the daily run did not reach its end, the following rat could hardly be seen, and one video ended with buttons on top of the map.
- Windows sometimes locks a file for a moment while the content is built. `scripts/write.mjs` tries again now.
- In the full run, all 1,211 browser tests and the Rust tests passed. The build of the Windows app failed once, while the disk was nearly full. It was repeated, and the check of the new app passed.

**Inventory & Crafting** (checkpoint 081)

- The rules of the bag were checked without a window: a full bag, no place for a new axe, splitting without an empty slot, saving and reading. After each of 3,000 random moves, nothing was lost or doubled, and no stack was too high.
- All 32 projects were started, and the finished ones were used with a drawn mouse. The last game was played from the first piece of wood to the other side of the river.
- Found and repaired while testing: a thing that was just picked up could be saved with the number 0, the raft was hidden behind the sky, and the words of the recipes were too small.
- Pictures from the start to the end of all 16 videos were looked at. Three were made again: Godot showed a warning at two lines of the save code, and two videos ended with a closed bag.
- A course for gems shows its introduction to everybody. Its lessons, test and project stay closed until it is unlocked. A new browser test checks this.
- The full run passed at the first try: 1,197 browser tests, the Rust tests and the real Windows app.

**Level Design 101** (checkpoint 080)

- All 32 projects were first played by a small program without a picture. This found places that nobody could pass: spikes right before a gap, a jump below a low roof, and a row of spikes that was wider than the longest jump. The maps were changed.
- Measured for the lesson about repairing: eight rounds of up to 38 seconds with small mistakes. With gaps of four blocks, five rounds were finished, with 42 falls in all. With gaps of three, all eight were finished, with 6 falls.
- Measured for the lesson about checkpoints: a round with two falls took 33 seconds without the flags, and 21 with them.
- The warnings of Godot in `builder.gd` were removed.
- Pictures from the start to the end of all 16 videos were looked at. The video about the map of falls did not show clearly where people fall, so it was made again with more rounds, three times as fast.
- The full run passed at the first try: 1,179 browser tests, the Rust tests and the real Windows app. After it, only one sentence of the last task was corrected, and the related tests were repeated.

**Game Design Basics** (checkpoint 079)

- All 16 projects were first played by a small program without a picture, at their start and at their end. It collects cheese, brings it to the hole, and gets out of the way when the cat shows its sign. A whole game was played from the title to the card, and started again with R.
- Measured for the lesson about warnings: eight rounds of 35 seconds with nine shuffled places. With the sign, the program finished all eight, and without it only three. It needs a quarter of a second to react. This was a program, and not a person.
- The sounds of the three videos with sound were measured. Their highest level is about 5 dB below full.
- Pictures from the start to the end of all 16 videos were looked at. In one, a mark was on the wrong line, and in another one, the game ended before its result was shown. Both were made again.
- The first full run failed in two tests on both screen sizes: with three old lessons gone, the questions of other courses had moved to other engines. The old numbers are kept free now, and those questions have their engines again. Some of their wrong answers are different ones.
- A second full run found an empty box instead of the picture of the course. This showed that 23 newer courses had no picture in the full list of tutorials, because the tests only looked at its first six cards. All 47 have one now, and the test opens the whole list for guests, free, Pro and admin.
- The test that opens a lesson offline failed in two of these runs, because the browser needed more than 30 seconds to store the app. It had to store 1,531 files one after the other, and each task and each term was a file of its own. The tasks of a course and the terms with the same first letter are now in one file each, so only 389 files are left.

**Multiplayer in Godot** (checkpoint 078)

- All 16 projects were first run in two windows without a picture, at their start and at their end. A script pressed the buttons and keys, and each window wrote down which players, points and texts it knows. Both windows agreed in every task.
- This found a mistake in the task about prediction: the server moved a guest too slowly, because move_and_slide counts with the time of a picture when it is called over the network. Now both sides take steps of a fixed length.
- While filming, two beetles that ran to the same star blocked each other. They pass through each other now, and the videos with a race were made again.
- Measured for the lessons: joining takes about 20 ms with 127.0.0.1 and does not work with localhost, a call without an answer ends after about half a minute, and a crashed guest is noticed after about six seconds. Four windows at once worked.
- Pictures from the start to the end of all 16 videos were looked at. Two marks on the code were in the wrong lines, and were corrected.
- The full run passed at the first try: 1,149 browser tests, the Rust tests and the real Windows app. After it, only the level of the course was changed from Beginner to Intermediate, and the related tests were repeated.

**Plan Your Game** (checkpoint 077)

- Each task was first worked through without filming. The recorder stops when a part does not land, a line does not hold or a text is not written. This found lines that ran through other parts, and the diagrams were arranged anew.
- While filming, one line missed its part, because the page had moved a little. The recorder now looks again before it lets go, and the video was made again.
- Pictures from the start to the end of all 16 videos were looked at. The last video said "Save it" without showing it, so it was made again.
- A new browser test opens all 17 diagrams of the course in the Game Planner, on both screen sizes, and counts every part and line. The files were not opened in draw.io itself this time.
- The full run passed at the first try: 1,131 browser tests, the Rust tests and the real Windows app. The new test was added after it, and passed together with the other 19 tests of the Game Planner.
- The paper game was only planned and counted through: the shortest way to all five houses takes eight of the ten turns without wind. Nobody has played it.

**Cutscenes in Godot** (checkpoint 076)

- The scenes were first run by a script that took pictures at chosen times. This showed two cameras that saw the back or the side of a head, and they were moved.
- The skipping was tested with nine runs: once without, and eight times with Escape at different moments, also in slow motion and near the end. In all nine, both robots, the star, the camera, the time and the sound were the same in the end.
- In a first version, Escape after the end of the scene would have left the screen black. The script now asks if the scene is still running, and the lesson explains why.
- All videos were looked at from start to end. The four videos with sound were measured. The bang touched full level, so it was made quieter in the sound file and in the videos.
- In the full run, one new test failed on both screen sizes: a search for "skip cutscene" did not find the lesson. Its description now has the word cutscene, and 86 related tests were repeated and passed.

**Physics in Godot** (checkpoint 075)

- All 32 projects were run in Godot without a window before a video was made. A script pressed the keys, and wrote down where every body was. The numbers in the lessons come from there: the first jump of the ball reaches 59 percent of the height, a vase hits the ground with 754, and the smaller friction of two surfaces counts.
- This showed that a hero who pushes in every tick makes the crate faster without an end, and is taken along by it. So the script has a limit, and the lesson explains why.
- Ten balls were shot at a thin wall with Continuous CD, and none got through. Without it, the ball passes the wall.
- All videos were looked at from start to end. In the task about sleeping bodies, a crate had fallen off before the push. The crates stand in eight towers now, and the video was made again.

**Quick pulls in the labs** (checkpoint 075)

- The finger test that failed once in checkpoint 074 failed again in the full run. This time the cause was looked for, and it was in the app: letting go took the arm from the last picture that was drawn. On a busy phone, newer moves were not drawn yet, so they were lost. The joints lab had the same mistake.
- Two new tests send a move and the letting go at once. Before the repair, both the arm and the crate jumped back all the way. Now they stay.

**Blender for Games** (checkpoint 074)

- All 13 tasks for Blender were done in Blender 5.3.1 with simulated clicks and keys. After each one, a script read the sizes, origins, parents, materials and keyframes from the file.
- All videos were looked at from start to end. This showed that the two cuts of the handle were missing, although nothing had failed: the handle was a plain bar. The task was corrected, and it and all later ones were filmed again.
- The exported file was read: one crate with a lid and a lock, three materials, one picture and the animation Open. In Godot, the space bar opens and closes it. A script pressed the key three times and measured the lid: it opens to 118 degrees, rests at 110, and closes to 0.
- The Blender files are checked for folders of the computer that made them. This found one that Blender itself had left in the first material. The cleaning script removes it now, and all 14 files are free of it.
- In the full run, one of the 1,085 browser tests failed: pulling a bone with a finger. The computer was busy with two builds at that time. Repeated on its own, it passed 10 of 10 times.
- The test of the Windows app failed once, because the small AI model explained an error without the words that the test expects. Its answer was not wrong. Repeated with the final build, the test passed 3 of 3 times.
- After the full run, only the picture of the place was changed in 11 tasks. The 40 browser tests for the Blender courses were repeated and passed.

**Godot 4 Fundamentals** (checkpoint 073)

- All 10 new tasks were done in Godot 4.8 with simulated clicks and keys. After each one, the scripts, scenes and settings were compared with the plan. The painted level was read from its file: 36 squares in the right places, and all three kinds of tiles are solid.
- All videos were looked at from start to end. This showed that the hero could not reach the platforms: a jump was 104 pixels high, and a platform 128. The jump was made stronger, and all 10 videos were filmed again. Now the hero climbs both platforms, jumps over the gap and collects four coins.
- The 16 downloads of this course hold 28 projects. 26 of them were run in Godot without a window, and showed no error or warning. The other two are empty projects with which a lesson begins.
- The ZIP that the last lesson exports was opened and started without the editor. It holds all scenes, scripts and pictures.

**Complete courses** (checkpoint 072)

- A unit test reads each of the 14 course files and checks every part: lessons in the right order without a gap, explanations, summaries, terms that exist, diagrams, ten different questions with a lesson for each, and a project with files that exist.
- One test looks at the length of the answers. At first, the right answer was the longest one in 72 percent of the questions, so it could be guessed. Most wrong answers were rewritten.
- 18 browser tests run on both screen sizes: all 14 courses with their test and project, failing, repeating and passing a test, finishing a project, assignments that stay ticked, courses without these parts, and the page in Arabic.
- The pages were looked at on a computer and on a phone. Diagrams that were cut off, cards without a gap and lists without dots were corrected.

**Glossary** (checkpoint 071)

- A unit test checks each of the 594 terms: definition, explanation, example, Arabic name, at least two related terms that exist, a course, and two questions with three different answers. All 594 are also found by their Arabic name.
- Five new browser tests run on both screen sizes: all 15 topics with the right number of terms, a word in a lesson that opens its meaning without leaving the lesson or ticking the step, learning a term, following its links, and searching by other names and in Arabic.
- All 95 diagrams were looked at. Some labels lay over lines and were moved.
- The underlined words of all 522 lesson tasks were listed with the text around them. That showed wrong ones, such as "Start", "Drag", "round" and "floor", and "Normalize" for sound that led to the term from mathematics. They were removed.
- The larger glossary changed one search of the assistant: "What does lod bias do" had no source before, and now finds the term level of detail, which explains it. The test was adjusted.

**Course Sound Effects in Audacity** (checkpoint 070)

- All 16 tasks were done in Audacity 3.7.7 with simulated clicks and keys, first as a trial and then for the film. All 16 videos were looked at from start to end, with the wave of their sound below the pictures. 14 have sound, and the two about exporting are silent.
- The finished sounds were measured. Noise reduction: the pause goes from -27 to -45 dB. Compressor: the quiet and the loud part were 16 dB apart, and are 4 dB apart now. Loudness: click, open and error were at -18, -25 and -12 dB, and are all at -20 dB. The loop: its end and its beginning differ by 0.0001. Export: 794 kB as WAV, 79 kB as Ogg Vorbis.
- This found two mistakes. Audacity remembers the last values of its effects, so the first films had values of the trials in them, and some sounds were too quiet. All 16 were filmed again with fresh settings. And the step and the explosion ended with a small jump (0.03 and 0.05), because Normalize moves the wave by default. The three films were made again, the sounds now end at zero, and the lesson explains it.
- Nobody has listened to the sounds yet. They were only measured.

**Course Model and Texture Optimization** (checkpoint 069)

- The 8 Blender tasks were worked through one after the other, only with simulated keys and clicks. After each task the vertices, faces, triangles, materials and colors were read from the file.
- One well: 93,184 vertices and 46,592 triangles at the start, 1,295 and 2,143 at the end. The baked colors were compared with the six materials, and they are the same apart from rounding.
- Measured in Godot, before and after: 1,500 wells 204 to 55 draw calls and 2.3 to 1.0 ms; 2,000 wells 7.1 to 2.1 million triangles; the town 2,771 to 542 draw calls and 2.8 to 0.9 ms; the forest 4.0 to 0.4 ms on the graphics card; the gallery 337 MB to between 177 and 193 MB; the street 0.18 to 0.13 ms on the graphics card.
- All 16 videos were looked at from start to end, and the numbers on the screen were compared with the texts. Two texts were wrong and were corrected: the memory of the packed pictures (83.0 to 81.6 MB, because Godot compresses pictures by itself) and the share saved in the street.
- All 16 Godot projects run without a message. The smoothing of the well also works without the file of the Blender installation.
- The check of the downloads stopped two Blender files that named a folder. The cleaner now also handles links to files of Blender, and the recorder takes the folder out of rendered pictures.
- A unit test found one subtitle that was too long for its time. It was shortened.

**Course Animation in Blender and Godot** (checkpoint 068)

- The 10 Blender tasks were worked through one after the other, only with simulated keys and clicks. After each task the keys were read, and the lowest point of the feet was measured in every frame. That is how the feet under the grass before the take-off were found (5.7 cm); they are now the subject of a lesson.
- Fewer keys: 5,040 to 468, and the lowest point of the feet moved by one millimetre at most. Fewer bones: 21 to 16, with the feet at the same height in the run as before.
- The first export began one frame late, so the walk lasted 1.04 seconds. With the right switch it is 1.00 seconds, measured in Godot.
- The speeds of walk (0.9 m/s) and run (2.3 m/s) come from the movement of the feet in Godot.
- Crowds, measured without filming: animations outside of the picture paused, 6.2 to 2.3 ms per frame; far figures in every fourth frame, 8.7 to 6.2 ms; 1,000 figures as frozen poses, 29.0 to 2.6 ms. Simpler shapes: 1.23 to 0.41 million triangles, but no faster frame here.
- Compression: 48.2 to 25.3 kB for five movements.
- All 20 videos were looked at from start to end. Three were recorded again: twice Pip left the picture, and once the measured values had not settled. One other recording stopped by itself and worked the second time; the reason is not known.
- All 20 Godot projects run without a message, and no Blender file names a folder of this computer.
- A unit test found one Arabic subtitle without an Arabic word. It was rewritten.

**Course Character Modeling in Blender** (checkpoint 067)

- The 21 Blender tasks were worked through one after the other, from the empty scene to the export, only with simulated keys and clicks. After each task the sizes, faces, modifiers, bones and keys were read from the file.
- All 22 videos were looked at from start to end. Six recordings were made again: combined keys were shown wrongly, the clean lines could be seen too briefly, a leg went backward, and the talking figure was not in view.
- The weights: before the repair, lifting the leg by 80 degrees moved the front corner of the shirt by 5.1 cm, and afterwards not at all.
- The export: a first file had only half of the body and the dense sculpture in it. Now it has 4,804 triangles, six materials, two textures and one animation, and it was played in Godot without a message.
- All 42 Blender files in the downloads were opened, and their pictures are inside of them. The two Godot projects run.
- A check before the commit found the path of a personal folder in every Blender file. They were cleaned, the recorder cleans each new one, and the downloads cannot be built from a file that names a folder.
- The search did not find "retopology" at first, because the word was missing in the description of the lesson. The first full run was cut off by its time limit on phone size, so that half was run again completely.

**Course about subtitles, and subtitles in the Cinematics Lab** (checkpoint 066)

- Every project was run in Godot, and its texts, times and loudness were read out: each line begins with its voice, the times of SRT, WebVTT and the film agree with the recording, and both clocks stay equal after a pause.
- All 18 videos were looked at from start to end, and the 11 with sound were measured under each subtitle. Nine were recorded again: the film stayed black because its size was 0, the menu changed together with the subtitles, a single word stood alone on a second line, and three scripts showed an error while they were typed.
- The 36 projects from the ZIP downloads were run in Godot. Three write messages about missing translations at the first start only (see KNOWN_ISSUES.md). Some report a sound in use, because the test ends the game while it plays.
- Unit tests: the times follow the shots, a line never stays longer than its shot, no word is lost when a text becomes two lines, special signs do not break a WebVTT file, the video player of the app can read the file, and old saved work still opens.
- Browser tests, desktop and phone size: write, move and save subtitles, read the three files, notice a text that is too long, choose size and background, and write Arabic from right to left.

**Course about large worlds** (checkpoint 065)

- Every project was measured at the start and at the end before the lessons were written. The videos were recorded one at a time, and the numbers in the lessons were read from the finished videos.
- Clear effects, start and end as in the videos: 12.9 and 0.7 ms for a frame (chunks in 2D), 49 and 3 ms for the longest frame (building in the background), 12.3 and 2.4 million triangles (grass), 15.4 and 3.1 ms (villagers), 2.4 and 0.2 ms (finding ways).
- 12 of the 18 videos were recorded again after a close look. Yellow frames marked wrong lines, four projects showed a warning about an unused variable, balls sank through the ground, the 2D view showed only a face, and two scripts showed an error while they were typed. The recorder finds lines by their text now. All frames in the six newest Godot courses were checked in the same way, and the others were right.
- The 36 projects from the ZIP downloads were opened and drawn in Godot without an error or warning.

**Optimization course** (checkpoint 064)

- Every project was measured before the lessons were written, at the start and at the end. The videos were recorded one at a time, and the numbers at the end of each run were read from the finished videos. The lessons name these numbers.
- Clear effects, start and end as in the videos: 5219 and 31 draw calls (shared material), 7.5 and 1.2 ms (meadow), 7.2 million and 232,000 triangles (simpler copies), 166 and 84 MB (compressed picture), 104 and 5 ms for the longest frame (loading in the background).
- Small or missing effects are named, too: mipmaps hardly change the time, and hiding things behind a wall does not remove their shadows.
- Two videos were recorded again, because a yellow frame marked the wrong lines when the code lay below the visible part. The recorder scrolls there now.
- The 36 projects from the ZIP downloads were opened and drawn in Godot without an error or warning.
- In the full run, 925 browser tests passed and one failed, about once in 30 tries. It was a real, older fault: a long press on Tutorials directly after the start did nothing, because the courses were still loading. It is repaired. A new test shows the fault every time in the old version, and both tests passed 80 of 80 times afterwards. The tests around menus, layout and touch (122) passed as well; the full run was not repeated.

**Sound course** (checkpoint 063)

- All 20 videos were recorded in the real Godot 4.8 with the sound of the game. For each one, the loudness of both ears over the time was compared with the subtitles, and pictures from its whole length were looked at. Nobody has listened to them yet.
- The projects were played with real key presses before the recording, and their sound was measured. This found five faults: zones of the bell and the door that touched the ground, a cave without an echo (the player needs an Area Mask), a coin rain that was still too loud after the repair, a fire that was too quiet, and a loudness picture that missed short sounds.
- Four videos were recorded again: one showed an error that came from the recorder, two subtitles counted wrongly, and one was louder than necessary. The last picture of all other Godot videos was searched for the same error mark, and none had it.
- The 40 projects from the ZIP downloads were opened and run in Godot without an error.
- A browser test plays a video and checks that sound is decoded, that Mute works, and that silent videos have no Mute button.
- In the full run, 907 browser tests passed and 5 failed. Three found a real fault: a line of code in a note made a lesson too wide on phones. Two were the new test itself, which asked for the length of a video before it was loaded. Both are repaired. These tests and all others of lesson pages (143) passed afterwards; the full run was not repeated.

**Hitbox course and lab** (checkpoint 062)

- All 18 videos were recorded in the real Godot 4.8. Pictures from the whole length of each were looked at, and also the scenes that the recorder made.
- The projects were played with real key presses before the recording, to check each number that the lessons name. The 36 projects from the ZIP downloads were opened and run in Godot without an error.
- Two videos could not be recorded at first, because the recorder did not reach the last rows of a list. Two were recorded again: one showed errors of the editor and the game writing the same files, and in the other the time was read in a wrong way. It had promised half of the time. Measured properly it is 0.94 ms before and 0.71 ms after, and 1.1 and 0.9 ms during the recording. The lesson no longer says "half".
- The lab was tested on desktop and phone size, by touch, in every colour theme and in Arabic. This found a picture that covered the sliders on phones, and a time bar that was not filled. Both are repaired.
- In the full run, 895 browser tests passed and one about the video player failed. The test was wrong: it pressed play again after the video had already ended, so the video began again. After the repair it passed 20 times in a row. The full run was not repeated for this.
- The Windows run also saves an attack in the lab, restores it from a backup and opens it.

**Course about 3D lighting** (checkpoint 061)

- All 18 videos were recorded in the real Godot 4.8. Pictures from the whole length of each were looked at, and also the scenes that the recorder made, drawn again in the game.
- The 36 projects from the ZIP downloads were opened and run in Godot without an error or warning.
- 14 videos were recorded a second time, because of what was seen: the editor adds a sun of its own to scenes without one, a rim light did not show an edge, a help text stayed in a corner, and times that were measured during three recordings at once were wrong.
- Measured alone, at 960 × 540: 0.53 ms with SDFGI, 0.14 ms without it, 0.11 ms in the baked room.

**Two failures in the full run** (checkpoint 061)

- The mouse test of the planner failed in 2 of 12 tries. The cause was a real fault: the view could jump when a part was added right after a diagram was emptied. It is repaired, and the test passed 40 times in a row.
- The Windows run stopped once, because the small AI model did not name the cause of an error script well. The search gave it the same source as before the new course, so this is the known weakness of small models.

**Course about 2D lighting** (checkpoint 060)

- All 14 videos were recorded in the real Godot 4.8, and pictures from the whole length of each were looked at. The recorder checks the finished scene of each task for the settings of the lesson, and compares the scripts.
- The 28 projects from the ZIP downloads were opened and run in Godot without errors in the scenes or scripts.
- Looking at the results found four faults, all repaired: a glow that was too weak to see, a hero that was missing in one scene, a normal map that was named but not shown, and a sentence that promised too much about speed.
- Measured in the last task, at 960 × 540: 0.10 ms with shadows, 0.04 ms without, 0.03 ms with near lamps only.

**Plans from an idea** (checkpoint 059)

- Unit tests: every kind of game, in 2D and 3D, for all three numbers of players gives diagrams without parts on top of each other, and each system has one place in the order of the work.
- Two files with 4 and 5 diagrams were opened in the real draw.io, page by page. Every text was there.
- `e2e/planner-idea.spec.ts`: idea, changes, saving, opening again, other topics, Arabic, phone size, and the model with fixed answers, also when it fails or is too small.
- In the real Windows app the Standard model read an idea without usual words, chose horror, and proposed to remove the enemies from a diagram. This run stopped once, because the test found the same message in two tabs. The test was corrected, and the whole run passed.
- How often the models are right is in [AI_BENCHMARKS.md](AI_BENCHMARKS.md).
- Not tested: ideas of real learners, a computer with 4 to 8 GB, a real phone.

**Game Planner** (checkpoint 058)

- All 62 plans were opened in the real draw.io and exported again. Each part and each line was still there.
- A plan that draw.io had saved opens in the app, and saving it again gives the same file, apart from the names of the cells.
- Unit tests: every part has an explanation, no part lies on another one, no line of a game plan runs behind a system, broken files are refused, and labels cannot bring HTML or scripts into a file.
- `e2e/planner.spec.ts`: changes with mouse, keyboard and phone size, undo, five file formats, files of draw.io, broken files, saved and unsaved work, all 23 templates, search and Arabic. The pages were also measured in every theme.
- In the real Windows app: five formats were saved, a plan was opened in the installed draw.io with empty settings of its own, and a saved plan came back from a backup. The file window of Windows was skipped in this test.
- Not tested: a learner who plans a real game, a real phone, macOS and Linux with draw.io.

**Course about Luau** (checkpoint 057)

- All 24 videos were recorded in Roblox Studio 0.751, in local places. Pictures from the whole length of each were looked at, and also every moment where a game starts.
- The recorder compares the finished scripts with the code of the lessons, and checks lines in Output, numbers on the leaderboard, texts on buttons, the speed and the height of a jump. So these are real results.
- Recording found four faults in the lessons: an open door whose key could not be reached, a leaderboard that is hidden in a small window until you press Tab, a missing script in a place, and a text that was too wide for its button. All are repaired.
- The 24 finished places from the ZIP downloads were opened in Studio and run. No script of the course gave an error.
- In the full browser run, the test of the task videos failed at first for three videos. Their length in the list was 0.2 seconds too long. The list now has the measured length, and the tests of videos and courses pass.
- The name and picture of the Roblox account were searched for in the videos, frame by frame where the leaderboard opens. "Player1" stands there.
- Not tested: a learner who follows the course, saving in a published game, two players at once, a Mac, and the Arabic subtitles by a fluent speaker.

**Course about GDScript** (checkpoint 056)

- All 24 videos were recorded in Godot 4.8. Pictures from the whole length of each were looked at, and the results are right.
- The recorder compares the finished scripts with the code of the lessons. Every script of the course was also started in Godot without a window, and its output read.
- All 48 projects of the GDScript downloads were unpacked and started. They ran without errors, except the two that have the mistake which the learner should find.
- The debugger, a crash, a second start with the saved result, and winning the game are real runs.
- `e2e/video-courses.spec.ts` opens all 48 tasks of both courses as a guest, a free account and an admin, on two screen sizes, downloads a project of each course and reads the files in it.
- Not tested: a learner who follows the course, older versions of Godot, and the Arabic subtitles by a fluent speaker.

**Course about VS Code** (checkpoint 055)

- All 24 videos were recorded in the real VS Code 1.148, with its own settings, extensions and home folder. Pictures from the whole length of each were looked at.
- The recorder compares the finished files with the code of the lessons, so the code in the course is the code that ran. In 23 of the videos VS Code gives its own picture. The part made in Godot was filmed from the screen and its edges were checked.
- Looking at the first recordings found two faults: a wrong number in the Git lesson, and a terminal without its first lines. Six videos were made again.
- The debugger only stopped at breakpoints when the address in `launch.json` started with `file:///`. The lesson says so.
- `e2e/video-courses.spec.ts` opens all 24 tasks as a guest, a free account and an admin, on two screen sizes, and checks pictures, videos and width. It also passes a lesson, downloads code, and searches in English and Arabic.
- Not tested: a learner who follows the course, macOS and Linux, and the Arabic subtitles by a fluent speaker.

**Visual Studio Code** (checkpoint 054)

- In the real Windows app: a Python project was created on the disk, the real VS Code 1.148 opened its folder, and then line 17 of `main.py`. It used empty settings of its own, not those of the owner. Creating the same project again was refused, and the changed file stayed as it was.
- The Python and C# starters were played to the end, and the Godot starter ran in Godot 4.8 without errors.
- Rust tests refuse names and paths that lead out of the folder, programs, and VS Code task files.
- `e2e/vscode.spec.ts` tests the page with and without VS Code, the ZIP file, the way of an exercise to a project and back, wrong files, and 320 pixels in Arabic.

**Godot task videos** (checkpoint 053)

- The six videos were recorded in the real Godot 4.8 editor, in an empty project. Pictures from the whole length of each were looked at: only Godot is visible, and the results are right.
- The recorder checks the finished scripts, the edges of the picture, and that the running game is in front.
- `e2e/task-videos.spec.ts` plays the end of each file, jumps to a step, and reads the Arabic page on a phone size. A unit test compares the steps, times and both languages.
- The first recording showed a strip of the desktop. It was deleted, and the edge check was added. Two other recordings hid the running game and were made again.
- After a jump, two subtitles showed at once, in the lab videos too. Fixed with a short gap, and tested.
- Not tested: a real phone, and a learner who follows the videos.

**Video player** (checkpoint 052)

- `e2e/video-player.spec.ts` plays real videos with the mouse and with the keyboard only, continues after a restart, uses bookmarks and notes, full screen, a missing file, 320 pixels in Arabic, and the clip of a task.
- The tests found three faults, all fixed: a pause during the first loading sent the video back to the start, the Delete button of a note was outside a small screen, and English subtitles showed on Arabic pages.
- The two tests of the first fault were repeated 60 times without a failure.
- Not tested: a real phone, and the full screen button inside the real Windows app.

**Top bar and saved work** (checkpoint 051)

- `e2e/top-bar.spec.ts` measures the bar and every open menu for a guest, a learner and an admin at eight widths from 420 to 1920 pixels, with text at 100% and 125%, and at 320, 360 and 414 pixels in Arabic. Nothing overlaps, leaves the window or is behind the page.
- Closing with a press outside, Escape, Tab, another menu and another page is tested, and so are the arrow keys.
- Each lab tab gets a change, is closed without saving and is opened again. Export, import, wrong files, the limit of three visits and other accounts are tested too.
- The first version of the autosave wrote once more after saving. In the real app, a guest's work then showed up again after it had moved to an account. The Windows check found this. It is fixed, and a test guards it.
- In the last full run, 693 of 694 browser tests passed. The other one read the time of the Physics Lab one frame too early. It was corrected and passed 24 of 24 times.
- Not tested: a real phone, and the save window of Windows for the export.

**Updating from 0.9.12** (checkpoint 050)

- `scripts/update-smoke.mjs` used installers of both versions with their own name and data folder. The installed GameSprout on this computer was not touched.
- The first run showed two faults. 0.9.12 did not save anything to its database after a passed check, and the new version had the same fault. The public content (version 9) replaced three courses and would have hidden 12 lessons.
- After the fix: the learner is still signed in, the theme and the passed section are kept, and all data is in the database. The older content does not hide lessons. A backup made with 0.9.12 before the first check can be restored, and a new backup brings the passed checks back.
- The installers were run one over the other. The update inside the app needs signed files, so it can only be tested after publishing.
- The test passed with a debug build and with a release build of 0.10.0. The 0.9.12 in it was built from the tag, and is not the signed file that people downloaded.

**Windows package** (checkpoint 050)

- Built from a clean checkout without keys or a `.env` file: setup 31.4 MB, MSI 32.6 MB and the single program file 41.3 MB. The programs say version 0.10.0. None of them is signed.
- The MSI was unpacked and holds the app. The package itself was not installed or opened, because it would use the data of the GameSprout that is installed on this computer. The release build in the update test has the same code with another name.
- In the same clean checkout, the format check, the unit tests, the lesson check and the sign-in test of the GitHub workflow pass. Its last run on GitHub, on 17 December, stopped at the format check.
- Linux and Android packages of 0.10.0 were not built. GitHub builds them when the version is published.

**Colour themes on the main pages** (checkpoint 049)

- 23 pages were measured in 18 themes and the four older ones, at desktop and phone size: all text (4.5 to 1) and icons (3 to 1), with the side menu and the title bar. See-through parts and blends count too. Text on photos and switched-off buttons do not.
- The first run failed on every page. The weakest were the "Earn only" label (1.0), white symbols on profile icons (1.2) and gold in light themes (1.4).
- After the fix everything measured passes.

**Colour themes in the labs** (checkpoint 048)

- All seven lab tabs were measured in 18 themes and the four older ones, at desktop and phone size. Text needs 4.5 to 1, lines and shapes 3 to 1.
- The first run failed in all seven tabs. The weakest were the timeline line (1.2), the floor and the robot (1.3), and the bones in High Contrast (1.2).
- After the fix everything measured passes. Pictures in Pure Light, Royal Gold and High Contrast were also looked at.

**Touch in the labs** (checkpoint 047)

- The browser tests at phone size now send touch events. The first run failed: pulling stopped after about 20 pixels, a second finger moved the hand by 22 pixels, and the crate, the bones and the hand were only 19 to 23 pixels wide for a finger.
- After the fix: the crate, a keyframe, a bone, the hand, the 3D picture and a slider follow the finger. The page scrolls beside them and not while something is pulled. A touch that is interrupted leaves nothing stuck. Everything that is pulled has at least 28 pixels.
- The Create page uses dragging too, but it has a button for every item. Dragging there was not tested with touch.
- Not tested: a real phone, the Android app and Safari.

**3D basics** (checkpoint 046)

- Unit tests: the axes, signs and units of the three engines, every number can be read back, turns that look the same count as a fit, only the sides that can be seen are drawn, and damaged saved work is refused.
- Browser tests, desktop and phone size: fit the box with sliders and the keyboard, change the engine without moving the box, reach the target with the axes of Unreal, look around with buttons, sliders and the pointer, save and open, and Arabic.
- Windows app: the box is part of the backup check, and its video plays.
- Not tested: a finger on a real phone, and the settings in Unity, Unreal or Godot.

**Backups with lab work** (checkpoint 045)

- The first try in the Windows app failed: a good backup was refused with "Invalid backup state." The new Rust tests had not shown it, because their backups had no last open page.
- Windows app, after the fix: work in all six lab tabs was backed up, deleted and restored, and each one opens. An arm saved after the backup stayed. The same file works in a second account.
- A wrong password, a file that is cut off and a file that is not a backup change nothing.
- Rust: backups from before the labs or with only some labs remove nothing, damaged lab data stops the whole restore, and damaged data on the device does not stop a good backup.
- Not tested: a backup file from a released version, the save window for the file, and restoring on Linux and Android.

**New lab videos** (checkpoint 044)

- Six videos were recorded and looked at from start to end, one picture every 2 seconds. No names, folders or accounts are in them.
- The first recordings were wrong in places: the mouse missed the moving crate and controls below the window. The recorder now stops when this happens.
- All seven videos play with both subtitle languages in the browser, on desktop and phone size, and in the Windows app.
- Not tested: a real phone, macOS and Linux. A fluent speaker has not read the Arabic subtitles.

**Bones** (checkpoint 043)

- Unit tests: the hand lands exactly where it is pulled with both elbows, a place that is too far stretches the arm, changing the mode does not move it, and damaged saved work is refused.
- Browser tests, desktop and phone size: reach the ball both ways with the keyboard, pull a bone and the hand with the pointer, save and open, and Arabic.
- Not tested: a finger on a real phone, and the settings in Unity, Unreal or Godot.

**Camera blends** (checkpoint 042)

- Unit tests: the camera never jumps for many mixes of two shots, a blend is never longer than its shot, the mountains always reach the edges, and cutscenes saved before blends still open.
- Browser tests, desktop and phone size: turn a cut into a blend with the keyboard, compare the largest jump of the picture before and after, reach the goal, and Arabic.
- Not tested: the same blend in Unity, Unreal or Godot.

**Joints in the Physics Lab** (checkpoint 041)

- Unit tests: swings and springs take the time that the textbook formulas give, a rod keeps its length, a loose rope pulls tight, every mix of end values stays in the picture, and damaged saved work is refused.
- Browser tests, desktop and phone size: reach all three goals with the keyboard, pull the crate with the pointer and let it go, change a value while it plays, save and open, and Arabic.
- The tests found that a strong spring could pull the crate through its own hook. That is fixed.
- Not tested: a finger on a real phone, and the same values in Unity, Unreal or Godot.

**Your own pictures as sprite sheets** (checkpoint 040)

- Unit tests: cells with a border and gaps, no cell under one pixel, file types by their first bytes, damaged saved work, and sheets saved before borders existed.
- Browser tests, desktop and phone size: cut a picture made by the test, check the color on the screen, save, open the file again, and see that nothing is uploaded. Wrong, damaged, too wide and too large files give a message. PNG, WebP and JPG open. Arabic too.
- Not tested: a real sheet drawn by an artist, and the file chooser inside the Windows, Linux and Android apps.

**Sprite sheets** (checkpoint 039)

- Unit tests: every drawing stays inside its cell, all 18 frames differ, every grid keeps the frames in order, and damaged saved work is refused.
- Browser tests, desktop and phone size: find the grid with the keyboard, reach all three goals, play the six walking frames, change the tab without losing work, save and open, and Arabic.
- The setting names were read in the manuals of Unity 6.3, Unreal 5.9 and Godot. They were not tried in the engines.

**Saved work in the labs** (checkpoint 038)

- Browser tests, desktop and phone size: save, open, change, rename and delete a setup, all three labs, separate lists for two accounts and a guest, a full device, and Arabic.
- Real Windows app: a guest saved a crate, and it moved into the new account. A guest, an admin and a second account did not see it. It opened again after a reload.

Not tested: the Linux and Android apps with this change, and restoring a backup with saved lab work (done in checkpoint 045).

**.deb with the local AI** (checkpoint 037)

Built on Ubuntu 24.04. Installed with `apt` on a second, clean Ubuntu 24.04 with 4 GB of memory, 4 processor cores, no graphics card and a virtual screen.

- `apt` installed the web engine, GTK and the suggested packages. No library was missing, and the app started from its menu entry.
- The app recommended Ultra Lite, downloaded it and checked it. The AI used 0.9 GB.
- The AI wrote an answer and stopped when asked. After closing the window, and after ending the app by force in the middle of an answer, no AI process was left.
- The AI Assistant page was 46 pixels too wide, because of a long model name. After the fix, 20 pages in both reading directions had the right width in Ubuntu's web engine, with long choices put in every list.
- All 50 Rust tests passed there.

Not tested: a real screen and graphics card, Wayland, Debian 12, ARM, an update from an older .deb, and the .deb from the release build, which is made on Debian 12.

**AppImage with the local AI** (checkpoint 036)

Built and run on the Fedora 44 machine, with 8 GB of memory, a virtual screen and the Ultra Lite model on the processor.

- The AppImage starts and shows its pages. The AI turns on, writes an answer, and stops when asked.
- After closing the window, and after ending the app by force in the middle of an answer, no AI process and no temporary folder were left.
- Before the fix, the AI loaded two libraries from the AppImage, and a web page was opened with the AppImage's library, Python and theme settings. After the fix, the AI, a program and a web page got none of them.
- Small stand-in programs took the place of the browser and the art programs. They wrote down the settings that they received.
- All 50 Rust tests passed there.

Not tested: real browsers and art programs opened from the AppImage, an AppImage built on the older system that the releases use, an update of the AppImage, and ARM.

**Local AI on Linux** (checkpoint 035)

In the Fedora 44 machine from checkpoint 034, with 6 processor cores and no graphics card. The app was the installed RPM, used with mouse and keyboard.

| Memory | Model that the app recommended | Memory used by the AI | Still free |
| ------ | ------------------------------ | --------------------- | ---------- |
| 4 GB   | Ultra Lite                     | 1.0 GB                | 2.8 GB     |
| 6 GB   | Lite                           | 1.9 GB                | 4.3 GB     |
| 8 GB   | Standard                       | 2.0 GB                | 6.5 GB     |
| 12 GB  | Advanced (not run)             |                       |            |

"Still free" counts memory that Linux can take back from its file cache, where part of the model also is. No swap was used and no program was ended for lack of memory.

- Ultra Lite was downloaded in the app, with its checksum. Lite and Standard were copied from the test PC.
- Each of the three models wrote an answer. Ultra Lite also showed guides and refused an off-topic question.
- Stop ended an answer, and the AI did no more work after it.
- After closing the window, no AI process was left.
- Before the fix, ending the app by force left the AI running with 0.9 GB. After the fix nothing was left, also in the middle of an answer.
- All 48 Rust tests passed there. One of them exists only on Linux.

Not tested: Advanced on Linux, a graphics card on Linux, ARM, and a real computer with little memory.

**RPM package** (checkpoint 034)

On Fedora 44 (Cloud image, checksum compared, security module SELinux on) in a VirtualBox machine with a virtual screen:

- The RPM was built from the project. All 47 Rust tests also passed there.
- Fedora's installer finds every needed library, also for an empty system. The menu entry is valid.
- The app starts from the menu entry. Home, AI Assistant, Physics Lab and the update panel were opened and looked at.
- A test version with the number 0.9.0 did not offer the AppImage, although 0.9.12 is in the public releases.
- Installing 0.9.12 over it kept the learner's data. Removing the package removed its files and kept the learner's data.

Not tested: a real Fedora computer with a desktop such as GNOME, Wayland, sound, videos, sign-in, ARM, openSUSE, and an update to a newer RPM through the app, because no release has one.

**Fixes across several scripts** (checkpoint 033)

Models, with `scripts/benchmark-pair-fixes.mjs`: 8 errors that involve two scripts (5 Unity, 2 Godot, 1 Roblox), 3 tries each. "Not used" means that the app's checks refused the answer.

| Model         | One answer for each script    | One answer for all scripts    |
| ------------- | ----------------------------- | ----------------------------- |
| Standard (2B) | 1 right, 16 wrong, 7 not used | 1 right, 5 wrong, 18 not used |
| Advanced (4B) | 9 right, 12 wrong, 3 not used | 9 right, 5 wrong, 10 not used |

Answers of the Advanced model were read to check the scoring. The answers counted as wrong that were read were really wrong, for example only one of two needed changes.

- Rust: several files change and come back together. Nothing changes when one file is newer, read-only, outside the project, sent twice or held open by another program. A damaged backup stops the whole undo. Undo works after a crash between two files, and for changes saved by older versions.
- Browser: two scripts are edited, one is left out and included again, both are applied and undone. Nothing is written when one changed meanwhile. A closed or undone edit does not wait unseen. Long scripts, and the refusal in Arabic.
- Windows app: two scripts of a throwaway project are changed and undone together, checked in the real files.

**Saved assistant chats** (checkpoint 032)

- Rust: nothing is saved while the setting is off, another account cannot read, rename or delete a chat, deleting an account deletes only its chats, extra fields such as a file are refused, and only the newest 50 stay.
- Rust: after deleting a chat, its text is not in any database file. The daily copy does not hold it either.
- Browser: turn on, ask, reload, open, rename, continue, delete, and both answers when turning it off. Attached scripts, error messages and later answers about them are not saved. A second learner, an admin and a guest do not see the chats.
- Windows app: throwaway accounts for an admin and two learners. One learner saves a chat and opens it after a reload. The admin, the other learner and a guest are refused. All accounts and chats are deleted at the end.

**Model downloads that continue** (checkpoint 031)

- Rust tests with a small local server: two cuts in one download, a busy server, a server that cannot continue, a wrong range, a damaged part, a pause, a part that is already complete without internet, and a part of another version.
- Browser tests: pause, continue, delete, and an unfinished download from last time in Arabic.
- Windows app: the test cuts 20 MB off a copy of the 533 MB model, pauses, continues from Hugging Face, checks the whole file and starts the model.
- Not tried: a full disk, and pulling out the network cable during a real download.

**Admin page for the AI** (checkpoint 030)

- An admin turns a model off and then the whole assistant. Nothing changes before Save Changes, and the change shows afterwards.
- A guest and a free learner follow the settings and cannot open the admin page. With every model off, lesson search still works.
- A browser test asks two questions and finds only fixed labels in the counts, and no question text in the browser's storage.
- Windows app: a blocked model is hidden and refused. A guest cannot read the counts or change the settings. Sending a question as a label is refused. The saved table holds only a day, a label and a number.
- Added in checkpoint 032: in the Windows app, a real admin account turned a model on, saved the change and saw the counts.
- In the full run, one older search test failed on the phone size. It could read the list before the new results arrived. The test now waits for them. That half of the tests then passed again, and the search tests passed 40 times.

**Design system** (checkpoint 029)

- 65 pieces of the two example screens were compared with their size in the app. 63 match within 1.5 pixels. The two others are Arabic texts, where Figma and the browser use different fonts.
- The Figma script ran several times without leaving double styles, variables or pages.

**Short videos** (checkpoint 028)

- On all four screens and both sizes: nothing is loaded before the video is opened, it can be opened with the keyboard, it does not start by itself, it plays, and both subtitle languages load. The text is there without playing.
- Arabic pages start with Arabic subtitles.
- Every subtitle stays long enough to read, at three words a second or slower. The subtitle files are compared with the text on the page.
- Windows app: all four videos play with their subtitles.
- The Windows app check found a real fault: the first WebM files stopped after one frame with "video decode error", while they played in the browser tests. They used the full colour range. The recorder now makes videos with the normal colour range.
- The first recording had frozen parts, because one video was encoded while the others were still recorded. Encoding now waits until all recordings are finished.

**Own-engine lessons** (checkpoint 027)

- Visual Studio Community 2026 with fresh settings. A new Empty Project was made, both files were added, and all six lessons were built in it without a warning.
- The code in the finished lesson files was put together the way a learner copies it. It is the same as the tested programs.
- The real games were played with real key presses: 60 steps a second, about 240 pixels a second, an exact stop at a wall and at the floor, two coins collected, and a clean end when the window closes. The last lesson was also played as a Release build.
- Holding the window for five seconds paused the game, and it did not race afterwards.
- Windows accepted and played the sound. Nobody judged it by ear.
- Browser: all six lessons open with all their pictures and keep their progress for a guest, a free account and an admin, on both sizes. One lesson was finished and kept its result. English and Arabic searches find them.

**Blender lessons** (checkpoint 026)

- Blender 5.3.1 with factory settings and its own settings folder. The modelling steps were done with real key presses in a scripted window. Some number fields and names were set by the script, and the painted lines were drawn by it.
- The finished crate measured 1 by 1 by 1 metre.
- Godot 4.8 (glTF) and Unity 6.3 (FBX): right size, the painted picture was there, and the lid opened and stayed open.
- This found that the picture is missing in Unity when it was not saved as a file first. The lesson now has a step for it.
- Browser: all seven lessons open with all their pictures and keep their progress for a guest, a free account and an admin, on both sizes. One lesson was finished and kept its result. English and Arabic searches find the course.
- Not tested: Unreal, other Blender versions, and a person following the lessons by hand.

**Audio lessons** (checkpoint 025)

- Unity 6.3, as a built Windows game, and Godot 4.8. The loudness of the left and right side was measured in both.
- Place in the world: equal on both sides in front of the campfire. Five metres to the right, the left side was louder: 0.32 against 0.09 in Unity, 0.09 against 0.06 in Godot. Silent at 20 metres.
- Crossfade: two seconds in both engines. A second press in the middle turned the fade around without a jump.
- Pause and mute: the engine sound stopped at its place and continued from there, the music went on, and mute gave silence.
- Volume settings: the loudness followed the slider, and both sliders kept their values after a restart.
- Browser: every new lesson opens in every engine with all its pictures, on both sizes. One lesson was finished with a free account and kept its result. Lessons 1, 4 and 7 open without an account. English and Arabic searches find them.
- Not tested: the Unreal steps, and listening with headphones.

**Multiplayer lessons** (checkpoint 024)

- Unity 6.3 with Netcode for GameObjects 2.7.0, as built Windows games, and Godot 4.8. Two copies each, and three plus a late one for the Godot lobby. In both engines: host and join, movement, a lobby where a player changes their mind, leaving as host and as guest, hosting and joining again, a crashed host, and joining without a host.
- Movement in the other window over one second: with smoothing 84 small steps in Godot and 117 in Unity, without it 9 and 31 jumps.
- These runs found two mistakes in the first Unity script for a lost connection. Hosting a second time did not work, and the first fix removed the network manager at the start.
- Browser: every new lesson opens in every engine with all its pictures, on both sizes. This found the page that was too wide on a phone. One lesson was finished and kept its result. A free account cannot open them. English and Arabic searches find them.
- Not tested: the Unreal steps, two computers, and the internet.

**Game AI lessons** (checkpoint 023)

- Unity 6.3 with AI Navigation 2.0.9, and Godot 4.8. In both: the enemy visited four points in order for several rounds, walked around a wall, reported a closed way, chased a player, gave up three seconds after losing them, and four enemies reached their own places without overlapping.
- These runs found two mistakes before they reached a lesson. The first Godot script said "No way to the goal" although there was one, and the first chase followed a hidden player.
- Browser: every new lesson opens in every engine with all its pictures, on both sizes. One lesson was finished and kept its result. A free account cannot open them. Five searches, four of them in Arabic, find them.
- Not tested: the Unreal steps.

**App name** (checkpoint 022)

- A copy of the project was renamed with one command, to "Pixel Harbor" and then to "Pixelharbor". The web app was built and opened: Home, Engine Connect, Help, More and Settings showed only the new name, in both languages and on both sizes. With the first name, the Arabic tests took its two words for an English sentence, so the tests now leave the app name out. With the second name, all 145 tests that were run passed.
- Installers and engine plugins were not built with another name.
- In the full run, 392 tests passed and the picture test for a free account failed once on phone size. The app was right: hidden pictures in word tooltips arrived after the test had asked for all pictures. With a delay added on purpose, the old test failed 4 of 16 times and the corrected test passed all 16. The corrected test then passed 16 of 16 without the delay. The full run was not repeated.

**Top bar search** (checkpoint 021)

- "Try it", "Review your result" and a repeated question were searched in both languages on both sizes. No two results looked the same, and the window stayed inside the screen. The arrow keys were pressed 20 times, and the chosen result stayed in view and opened the right lesson.
- In the full browser run, only the new arrow key test failed, on both sizes, because of mistakes in the test. After the test was corrected, it passed. It also passed in the full run of checkpoint 022.

**Arabic**

- 45 screens on desktop and phone size, and each step of signing in, creating an account and recovering one: no sideways scrolling, no cut-off text, no text that is too small, and no English sentences outside lesson titles, sample questions and technical reports.
- The language can be changed and is kept after a reload. The menu panel opens to the left. Error text stays left to right.
- Tested with a stand-in for the account service: a wrong password, two different passwords, and a recovery code that stays until it is saved. Real accounts were not used in Arabic.
- Saving, copying and opening a support ticket, the course filter and search, and Help search in Arabic and English.
- A lesson, a chapter section and a glossary term were finished with all questions answered, the daily reward was claimed, a profile icon was used, and the glossary was filtered. A glossary word in a lesson opens inside the screen on a phone.
- In Code Lab, a script failed the checks, was corrected, passed, was explained, saved, renamed and deleted. A hint was refused without enough gems. A wrong lesson answer appeared on the mistakes page. Sending a script to an engine was not tried in Arabic.
- In Create, a node was added, connected and explained, a coin was collected, sounds were searched, and the exported game opened without errors with Arabic text.
- Checkpoint 016 (all browser tests passed in checkpoint 017): in the full browser run, only the new assistant test failed, on both sizes. It showed that English lesson text ran right to left. After the fix, the full run was repeated and that test passed. One picture test for Pro users on desktop failed once, because two Unity pictures did not load. Both files are in the build, and 16 repeats of the picture tests passed. The cause is not known.
- In the real Windows app, an Arabic question found the lesson and the Standard (2B) model answered in Arabic. An earlier run of this check passed although its picture showed the Home page, so the check now also makes sure that the question and answer are still on screen.
- Arabic questions: 60 game questions, 55 about other subjects and 53 searches are now permanent tests. On 20 game questions that were written before the last fixes and not used for them, 19 were accepted. All 15 questions about other subjects were kept out, and 11 of 15 searches gave the expected result. The computer that wrote the word list also wrote these questions, so real learners may get lower results.
- Arabic searches (checkpoint 017): 40 searches of the glossary and Tutorials are permanent tests. 36 of the 40 worked at the first try, but a few of them had been seen while the word list was being made. Of the other four, three needed new words, and one was changed because it asked for a word that the course text does not use. A browser test covers all three searches on desktop and phone size, and checks that English searches do not load the word list.
- Admin Dashboard and Users (checkpoint 018), with a stand-in for the account service: search, a password reset with its question, an error, the form for a new user and an empty result. The top bar was measured at eight window widths in both languages. Signing in as a real admin in the Windows app was not tried in Arabic.
- Other admin sections (checkpoint 019), with the same stand-in: seven sections opened on both sizes. In Content, a wrong number was refused and a draft was saved. In the lesson editor, all four sections were opened, and an empty question and an empty check were explained. Not tried in Arabic: publishing, replacing a picture, importing a content pack, backups, and changing admin self-registration.
- Last admin sections (checkpoint 020), with the same stand-in: a wrong price was refused and a draft was saved; broken FAQ text and a wrong email address were explained, and a ticket was answered; wrong testing files were refused and a sample session was imported. An automated tester did all six testing tasks in Arabic on both sizes. This checks the panel and is not a user test. Report downloads were not tried in Arabic.
- In Engine Connect, the plugin's explanation was read and its ZIP was downloaded. Opening a project and installing a plugin into one were not tried in Arabic.
- Checkpoint 012: one older picture test failed once in a full run while the computer was busy. It then passed 32 times out of 32.
- Real Windows app: Home, Tutorials, Help, Rewards, Glossary, Chapters, Code Lab, My Code, Review mistakes, Engine Connect, Create, Settings, Free Resources, Plans, Physics Lab, Animation Lab, Cinematics Lab and the assistant in Arabic without sideways scrolling, and Arabic kept after a restart.

**Free Resources**

- All 100 links were opened on 24 December 2026. Most answered the link script. Six websites refuse scripts and were opened in other ways.
- Search, type and licence filters, reload, empty result, licence text and links on desktop and phone size.

**Clickteam Fusion Starter**

- The finished game was built in the Clickteam Fusion window with the same menus as the lessons, saved, and played with the keyboard. The player moved, each of the five coins disappeared and added 1, the win message showed after the last coin, the player stopped at the top, bottom and left edges, and R started the game again with 0 coins. The right edge was not tried.
- Every lesson opens and keeps its ticked steps after a reload, as a guest, a learner and an admin, on desktop and phone size, without sideways scrolling. The course filter, both searches, the first guide and the event rows were tested.

**GameMaker Starter**

- GameMaker built and ran the finished game with its own tools. The keys were pressed by a test object: the player moved, all three coins were counted, the win message showed, a wall of blocks stopped the player, and R started the game again with 0 coins.
- The simpler code from the earlier lessons moved the player and printed "Coin collected".
- In the GameMaker window: the start page, new project page, sprite size, fill and ellipse tools, origin, new object, event menus, the choice between GML Code and GML Visual, dragging an object into the room, Run with F5 and Stop.
- Every lesson opens and keeps its ticked steps after a reload, as a guest, a learner and an admin, on desktop and phone size. The course filter, both searches, the first guide and the GML code box were tested.

**Roblox Studio Starter**

- In Roblox Studio, a test game showed the message in Output, changed the platform colour every second, removed each coin and printed the message, counted a coin on the leaderboard, and sent the character back to the start after the lava with the score kept.
- Every lesson opens and keeps its ticked steps after a reload, as a guest, a learner and an admin, on desktop and phone size, without sideways scrolling or empty pictures.
- One lesson was passed and the pass was kept after a reload. The filter, both searches, the first guide and the Luau code box were tested. The engine chosen for other lessons stays the same.
- The older lessons were compared with checkpoint 008 and did not change.

**Cinematics Lab**

- In the model, each shot size fills the right part of the picture, and every movement ends on the subject. A zoom changes the hero and the mountains equally; a dolly hardly changes the mountains. The edge of the scene is never seen.
- In the page, every subject, size and movement changes the picture with the keyboard only. Length changes the total time.
- A fade goes dark and a cut does not. Shots are added up to six, moved, deleted down to one, and reset.
- Playing passes through the shots in order and stops at the end. Goals, engine names, reduced motion, and the picture staying in view on a phone.
- Opened as a guest, Free, Plus, Pro and admin.

**Animation Lab**

- The model passes through every keyframe, and each of the five easings gives different movement.
- In the page, every slider changes the animation with the keyboard only. Keyframes are added, dragged, moved with arrow keys and deleted, and cannot pass each other.
- Frame rate, onion skin, loop, goals, engine names, reduced motion, and the box staying in view on a phone.
- Opened as a guest, Free, Plus, Pro and admin.

**Physics Lab**

- The model matches the falling formula at three gravity values. Mass does not change the fall. Bounce at 1 neither gains nor loses height. The crate stays in the room at every mix of end values.
- In the page, each of the four sliders changes the path with the keyboard only and keeps the focus.
- Presets, goals, play, pause, moving the time by hand, reduced motion, and the picture staying in view on a phone.
- Opened as a guest, Free, Plus, Pro and admin.

**Plans and prices**

- An admin changes a price, publishes it, and the plans page shows it. A negative price is refused. This uses a stand-in for the desktop app's storage.
- Old BHD prices are ignored. Plans saved by earlier versions still open the same lessons.
- Student needs the tick, opens an advanced lesson, stays after a reload and can be ended.
- Free, Plus and Pro accounts see their own plan, keep their access and cannot open the price editor.
- Checked as a guest, a learner and an admin, on desktop and phone size, in English and Arabic.

**Not tested**

- Real payments of any kind.
- The database messages and rules, which need a live test server. They were not changed.

- Selecting "Open website" inside the Windows app. The test opens the page but not your browser.

- The Arabic wording, by a fluent speaker.
- Arabic on Linux, macOS or a real phone, or with the app's custom fonts and right-hand side menu.

- The AI engine on macOS, or on a real computer with 12 GB of memory or less. A virtual machine with 4, 6 and 8 GB was used.
- An installer containing this work. Only a debug build was made.
- The assistant on a real Android phone. Only a phone-sized browser window was used.
- Opening each of the 18 programs. The test checks that they are found.
- Project fixes on Linux and macOS, or while a game engine has the file open.
- Screen readers.
- People: nobody outside the project has tried the assistant yet.
