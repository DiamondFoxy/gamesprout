# Known issues

**AI answers**

- Small models make mistakes. They can invent menus and code, even when given a correct guide. This is why checked guides are shown first and the AI is optional.
- The gaming filter is not perfect. On 25 new game questions it accepted 9 straight away; the rest need the "It's about my game" button. It blocked all 25 new questions on other subjects. Some words from that test were added later, so it no longer counts as unseen.
- "Only answers about games" is a filter in the app. The models themselves are general models.
- Arabic answers were tried with five questions per model on 25 December 2026. Advanced (4B) answered all five sensibly, with small slips in its code. Standard (2B) invented a wrong fix in one answer and mixed parts that do not work together in another. In the Windows app it answered "What is the collider in my game?" with a long, partly wrong list instead of a simple explanation. Compare Arabic answers with the lesson that the app names. The other models were not tried in Arabic.
- A suggested fix can be wrong. Standard fixed 6 of 8 short test scripts and Advanced fixed 8 of 8. Longer scripts have not been measured. Read each change before you apply it.

**Design system**

- The Figma components show the Dark theme only. The free Figma plan allows one theme for variables. The other themes are there as colour styles.
- The page does not follow the app by itself. Measure and make it again after a design change. The main colours of Ocean Blue, Forest Green and Cyber Neon changed a little in checkpoint 048 and are still the old ones in Figma. So are the red of Sunset Orange, Nord and Dracula, and the new gold and label colours from checkpoint 049.

**Saved progress**

- Games made in Create and the answers of the study test are in the browser storage of the app. They are not separate for each account and not in a backup.
- Unsaved lab work is kept for the last three visits to each lab. Older unsaved work is dropped.
- The new top bar was tested in a browser at phone sizes, not on a real phone.

- Released versions 0.9.5 to 0.9.12 stop saving to the database after the first passed tutorial or chapter check. The data stays in the app's browser storage. Backups made with them can miss progress, and a new backup is needed after the update. Clearing the browser storage of the app before the update would lose that progress.
- Moving the data was tested on Windows with an account. It was not tested on Android or Linux.

**Colour themes**

- The labs and 23 main pages were measured in every theme, as a guest. Admin pages, pages of a signed-in account, and windows that open on top were not.
- Your own themes and main colours are not measured. The labs move weak colours towards the text, but a very weak choice can still be hard to see.
- The thin grid in 3D basics, the see-through copies of the box (onion skin) and the inside of pictures such as the cutscene are not measured.

**Game Planner**

- The texts of the diagrams and templates are in English, like the lessons. Names, short descriptions and buttons have Arabic.
- The app keeps the shapes and colours that it knows. A draw.io file with other shapes opens with the nearest ones, and pictures and lines without two ends are left out. The app says how many.
- Of a file with several pages, one page at a time can be edited. Saving writes only that page.
- The PDF holds the diagram as a picture, so its text cannot be selected. SVG and draw.io files keep the text.
- The advice about engines was written from their documentation. Not every feature was tried in each engine.
- draw.io was tested on Windows with the installed program. On Linux and macOS the app looks for the command `drawio`, which was not tested. Android was not tested.

**Plans from an idea**

- The app knows about 55 systems and 23 kinds of games. An idea with something else gets the nearest ones, and the rest has to be added by hand.
- Without a usual word for the kind of game, the app asks for it. The Standard and Advanced models found it in 11 and 12 of 14 such test ideas. So they are sometimes wrong, and the learner can change it.
- The rules were written together with 24 of the test ideas. The words of real learners were not tested.
- A "no" is understood directly before a word, as in "no enemies". Longer ways to say it can be missed.
- The size of a game is a rough guess from weights that we chose. It was not compared with real projects.
- The engine is the usual one for the kind of game. The plan does not know what the learner has already learned or installed.
- The network and database plans are a start, not a finished design. The tables show no data types.
- The model can propose wrong steps for a diagram: 8 and 7 of 10 free sentences were right, and its examples were written after a first run with the same sentences. Nothing changes before the learner accepts.
- Lists, diagrams and the saved text are in English, like the lessons.

**Version 0.9.14**

- The packages have up to 1.96 GB, and GitHub takes 2 GB at most. The next release with more courses does not fit in this way. Videos that are downloaded for each course are the plan.
- The videos in the packages have 720 lines instead of 1080 (`scripts/shrink-media.mjs`). The originals are in the project.
- When somebody opens a page within the first second of the very first start, the window for the first account closes it again.
- Not tried on a real phone or on ARM computers.

**Version 0.9.13**

- Each package has 550 to 900 MB, because all videos are inside. Android and Debian users of 0.9.12 have to download it once by hand, because the old update button refuses files over 256 MB.
- The AppImage does not start on Ubuntu 22.04. The `.deb` does. Videos and pictures were tried on Ubuntu, a virtual Android 14 phone, and Windows, but not on a real phone or on ARM computers.
- On a very narrow phone, the fields of the window for the first account reach the right edge.
- The test of the web version in one file (`pnpm standalone:web`) failed on GitHub. The reason was not looked into. This file is not part of the release.
- When you press Play while a video is still loading, nothing happens, and you have to press it again. This is repaired in the source, but not published yet.
- There is no "Standalone Setup" ZIP with all packages any more. It would have several gigabytes.

**Unity 3D Third-Person Game**

- Made with Unity 6.3 on Windows. Other versions, macOS and Linux were not tried. Nobody has tried it with a gamepad.
- Legs and arms are moved by a script. The Animator of Unity is not part of the course.
- Whoever used the four old lessons keeps their progress for the lessons 1 to 4, although these teach something else now.

**Unity 2D Starter Path**

- The course was made with Unity 6.3 on Windows. Other versions and macOS were not tried. The build for Windows needs Windows.
- In the videos, some things are done without the real mouse: names are written at once, pulling is shown with the name of the thing, and the letters for the text (TMP Essentials) are added without showing the window.
- The Animator of Unity is only named. Bolt moves with a list of pictures.
- Whoever used the three old lessons keeps their progress for the lessons 1 to 3, although these teach something else now.

**Multiplayer Basics**

- The network of the course is pretended, inside of one page. Real servers, accounts, encryption and hosting are named, but not built.
- The old lessons also had steps for Unity, Unreal and Godot. The ones for Unity and Unreal are gone from the app until their own courses are made.

**Optimization & Performance**

- The numbers in the videos were measured on a fast computer with a Ryzen 9 7900X. On a slower one they are higher, and the meadow of the first lessons shows fewer pictures than 60 in a second.
- The course needs a browser. The profilers of Unity, Unreal and Godot are named, but not shown.
- The old lessons also named steps for Unity, Unreal and Godot, and these are gone.

**2D Game Art & Animation**

- The points of the tail already know their bones at the start of the task. How to set points and weights for a picture of your own is only described, not done.
- The walk has rigid legs without knees. The feet fit the ground at one speed, and nearly at the others.
- The course is for Godot. The old lessons also named steps for Unity and Unreal, and these are gone.

**Intro to Pixel Art**

- Pixel Desk paints with the mouse or a pen. Its sheet cannot be painted with the keyboard, but the letters in the picture files can be changed with it. It is made for sheets with 8 or 16 pixels, and is no replacement for a large program.
- The sheet for an engine was saved as a PNG file and measured, but it was not loaded into an engine in this course. The names of the switches in Godot and Unity are only named.
- In the videos, the text of a picture goes into its file without the clipboard of the computer, so that nothing of the owner is changed. Learners copy and paste it.
- When a second page opens in a video, the page before it can be seen for less than a quarter of a second.

**Publishing & Monetization**

- The course gives no legal, tax or money advice. The share of a store, the tax and all sales in it are examples, and the learners look up their own.
- Nothing was published, so the forms of a real store are not shown. Their rules were read on 31 December 2026 and can change.
- The commands for packing were tried on Windows. Those for macOS and Linux are only written down.
- The release kit finds what is missing, but it cannot say if a text is good. The lessons tell learners to ask a person.

**Building a Game Dev Portfolio**

- The course ends with a folder that is ready to show. It does not put the website on the internet, because that needs an account, and is the decision of the learner.
- The website was tried in the browser of the tests and in Visual Studio Code, not in Safari or Firefox, and not with a screen reader.
- Only small web games can be played on the page from a folder. Games from an engine need a real host.

**C# for Game Developers**

- The course does not show the debugger of Visual Studio Code. It needs the C# extension of Microsoft, which was not downloaded. The learners read error messages and write tests instead.
- The videos were recorded with .NET 11 on Windows. The projects are made for .NET 11, and an older version cannot start them.
- The course has no engine. What is the same in Unity and Godot is only said in short notes.

**Build Your Own Engine**

- Learners who used the six old lessons keep their progress, although the lessons teach something else now. The old version was written in C++.
- The engine is made for learning. It draws in 2D without a graphics card API, tests every block of a level, and its editor changes one level that is kept in the browser.
- Its file for levels still knows the word clover. The course says so, and the last assignment repairs it.
- The projects were tried in the browser of the tests and in Visual Studio Code, not in Safari or Firefox. The games need a keyboard, so they cannot be played on a phone.

**Enemy AI & Behavior Trees**

- Learners who used the eight old lessons keep their progress, although the lessons teach something else now. The old version had steps for Unity and Unreal, and the new one only shows Godot. Unreal's own Behavior Tree editor is not shown any more.
- The tree of the course only knows yes and no. Tools for large games also know "running". The lesson says so.
- The honk before a chase is a pause without a sound. The project has no sounds.
- The test player is simple. Its numbers change from run to run, and they only compare levels. No people have played the garden yet.

**Game Audio Basics**

- Learners who used the seven old lessons keep their progress for the lessons 1 to 7, although these teach something else now. The old version had steps for other engines, and the new one only shows Godot. The old lessons about saved volume sliders and changing music in Unity and Unreal are gone.
- The small speaker is a filter that takes the deep notes away. No real phone speaker was tried.
- The music made by code starts each step with the next picture, so a step can be up to 17 ms late at 60 pictures a second. The lesson is about music and not about exact timing.
- The loudness was measured, but no person with trained ears judged the mix.

**Mobile Game Development**

- Learners who used the four old lessons keep their progress for the lessons 1 to 4, although these teach something else now. The old version had short steps for other engines, and the new one only shows Godot.
- Nothing was tried on a real phone. The recorder sends the touches, and the project plays the phones, the safe area, leaving the game, the back gesture and a warm phone. Vibration is shown as waves at the edges.
- The Android preset was made, but no app was built, because the export templates of Godot and the Android tools are not installed. The last lesson says so and explains the rest as text.
- The number of drawn pictures was measured, and not the use of a battery.

**UI/UX for Games**

- Learners who used the four old lessons keep their progress for the lessons 1 to 4, although these teach something else now. The old version had short steps for other engines, and the new one only shows Godot.
- The controller and the finger in the videos are real input events of Godot that the recorder sends. The game was not tried with a controller or a phone in the hand.
- After a player has chosen other keys, the hint in the game still says Arrow keys. Changing it is an exercise of the course.
- The course measures contrast and shows a gray view. It does not replace a test with people who see, hear or move differently.

**Tilemaps & World Building**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now. The old version had short steps for other engines, and the new one only shows Godot.
- The course uses a mouse and a keyboard. It does not show how to play on a phone, and does not teach maps that are larger than the ones in the lessons. Large Worlds in Godot does that.
- The worlds were tried with a few numbers, and not with all. A number can give several islands, and some treasures can only be reached with a bridge.

**Shaders & VFX**

- This is the first complete course that only the Student, Plus and Pro plans open. It has always belonged to them, and that was not changed. Guests and free learners see what opens it.
- Learners who used the four old lessons keep their progress for the lessons 1 to 4, although these teach something else now. The old version had short steps for Unity, Unreal and our editor, and the new one only shows Godot in 2D.
- The shaders were tried in Godot 4.8 with the Compatibility renderer on Windows. Other versions, renderers and phones were not tried.
- The calm look follows a common rule about flashes, but was not tested with a tool for that.

**Boss Battle Design**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now. The old version had short steps for Unity, Unreal and our editor, and the new one only shows Godot.
- The numbers about difficulty come from a program that plays, and not from people.
- The course uses a keyboard. It does not show how to play the fight on a phone.

**Puzzle Game Design**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now. The old version had short steps for Unity, Unreal and our editor, and the new one only shows Godot.
- The game marks only boxes in corners as stuck. Other lost positions are found when somebody asks for a hint.
- The numbers about difficulty come from a program. No people have tested the levels.

**Roguelike Dungeons**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now. The old version had short steps for Unity, Unreal and our editor, and the new one only shows Godot.
- In 3 of 1,000 dungeons, only five of six rooms find a place. All of them can still be reached.
- The numbers about won runs come from a small program that plays, and not from people.

**Inventory & Crafting**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now. The old version had short steps for Unity, Unreal and our editor, and the new one only shows Godot.
- The course uses a mouse. Dragging with a finger works in Godot, too, but splitting needs a second button, and the course does not show another way.
- The save file is not protected against changes by players, and the last project does not save. The tasks say so.

**Level Design 101**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now. The old version had short steps for Unity, Unreal and our editor, and the new one only shows Godot.
- The course is about 2D levels seen from the side. Levels in 3D are only mentioned.
- The numbers about checkpoints and repaired gaps come from a small program that plays, and not from people.

**Game Design Basics**

- Learners who used the three old lessons keep their progress for the lessons 1 to 3, although these teach something else now.
- The course only shows Godot. The old version had short steps for Unity, Unreal and our editor.
- The numbers about fairness come from a small program that plays, and not from people. Nobody has tested the game with real players yet.

**Multiplayer in Godot**

- All tests ran on one computer, with up to four windows. Two computers and the internet were not tried. The project only listens on 127.0.0.1, and the lesson tells which line to remove.
- The slow network is a fixed delay in the script. Real networks also lose messages and change their speed, and that was not tested.
- In the star game, every player moves the own beetle, so a cheater could walk too fast. Only the task about prediction lets the server move everybody.
- Several projects use port 7000. Two of them cannot run at the same time.

**Plan Your Game**

- The videos show the desktop size of the app. On a phone, the Game Planner looks different, and dragging parts from the list is not filmed there.
- The numbers of Night Post, such as hours and turns, are an example. Nobody built this game, and nobody played the paper version in a group. The notes about testers in the last lesson are marked as an example.
- Marks in a few pictures name what was made with a button, such as "Teach", and not the button itself.

**Cutscenes in Godot**

- The robots are built from simple shapes and have no bones. The course Animation in Blender and Godot shows figures that really move.
- The lines of the dialogue go on by themselves. A key to go on is an assignment, and not a task.
- Skipping works by letting the time run 30 times faster. A scene of many minutes would still take some seconds.

**Physics in Godot**

- The course works in 2D. The same ideas count in 3D, but no task shows it.
- Godot does not promise the same result on every computer. So a pile can tip over in another way than in the video.
- Things that fall out of the picture are only removed in the last task.

**Blender for Games**

- The video for the export shows glTF and Godot. The FBX settings for Unity were tried with the first version of the crate, without handles and lock. Unreal was not tried.
- Dialogs that show folders are never filmed. So the videos say how to choose a name for a new file, but do not show the window.

**Godot 4 Fundamentals**

- The last lesson shows the export without the export templates, because they are not installed here (about 1 GB). It packs the game as a ZIP, and explains how to get a program. A finished program was not made or tested.
- In Coin Run, a hero who falls into the gap falls for ever. Winning and starting again are part of the final project.
- The lessons 1 to 3 have no buttons for touch screens, and the game was only tested on Windows.

**Complete courses**

- Nobody checks a final project or an assignment. Learners tick the points themselves, and the page says so.
- The final projects were planned from the lessons, but not built from start to end by a person.
- The final tests are in English, like the lessons. The names of the parts are translated, and not reviewed.
- The texts of the chapters are part of the app. The public content feed does not carry them, so a correction needs a new version of the app.
- The last course, Unreal Engine 5 Blueprints, can be learned, but is not complete. It lacks videos.

**Glossary**

- 545 terms explain a thing, but have no steps for the engines. Only the first 49 have them.
- 204 terms have no picture. Many of them do not need one, but not all were checked for it.
- The Arabic names were not checked by a fluent reader. The explanations are in English, like the lessons.
- A term is underlined by its spelling. In rare cases, the word has another meaning in a lesson.
- Learning all terms gives more experience points and gems than before. The prices in the shop were not changed.
- An app of version 0.9.12 cannot show the new terms. Publish the content only for version 0.9.13 or later.

**Course Sound Effects in Audacity**

- Recorded with Audacity 3.7.7 on Windows only. In older versions some menus have other places.
- Menus are not shown open in the videos. The path is written at the top right, and the pointer goes to the menu. The windows of the effects are the real ones.
- The voices were made by a script. A real recording has more kinds of noise, so the best values can be different.
- Recording with a microphone is explained in one note, but not shown, because the owner's microphone was not used.
- The sounds were checked by their waves and loudness, but not by a person. The owner should listen to them once.

**Course Model and Texture Optimization**

- Recorded and measured with Blender 5.3.1 and Godot 4.8 on one Windows computer with a fast graphics card. On a phone the differences can be larger or smaller; this was not measured.
- Godot already draws simpler shapes far away, so the triangles of 1,500 wells fell only from 8.3 to 5.2 million. The lesson says so, and points to draw calls and memory instead.
- The bucket, the beam and the rope of the well keep more sides than needed. The lesson names this as an exercise.
- The far shape with 535 triangles is a little crooked from close up.
- All impostor trees show the same side, and they do not work from above. The lesson says so.
- The wasteful well alone has 2.5 MB, so three of the downloads are larger than most others.

**Course Animation in Blender and Godot**

- Recorded and measured with Blender 5.3.1 and Godot 4.8 on one Windows computer. The numbers of the crowds are different on every computer; the lessons say so.
- Cascadeur is only mentioned. It is not installed here, so nothing about it was recorded.
- The walk is simple: the foot on the ground does not move at exactly the same speed all the time, so a very small slide remains at 0.9 metres per second.
- With simpler shapes (LOD) the triangles fell to a third, but the frame did not get faster here. The lesson says this openly, and why.
- The frozen crowd has eight poses. Close to the camera this looks choppy, and a whole group moves alike.
- Retargeting is shown between figures with the same bone names. Renaming bones with a BoneMap is only described.
- Tested on a computer, not on a phone.

**Course Character Modeling in Blender**

- Recorded and tested with Blender 5.3.1 and Godot 4.8 on Windows only. In Blender 4, some menus and names are different.
- The videos use a number pad. The lessons tell how to do without one.
- Pip has mittens instead of fingers, and one mouth shape. Hands with fingers and full lip sync are not shown.
- The star is painted once for both halves of the body, so writing on the shirt would be mirrored. The quiz of that task says so.
- The weights are repaired only at the front of the shirt. The lesson asks the learner to do the back in the same way.
- The import was recorded in Godot. Unity and Unreal Engine can read glTF or FBX, but this was not tried with Pip.
- The downloads of this course are about 38 MB, because every task has two Blender files.

**Course Subtitles in Godot, and subtitles in the Cinematics Lab**

- When a downloaded project with translations (tasks of lesson 7) is opened for the first time, Godot writes red messages that it cannot find the translations. It makes them in the same moment. They are gone at the next start.
- The SRT and WebVTT readers are short on purpose. They know no styles, no positions and only the name of a speaker. The lessons say so.
- The Arabic and Spanish lines were not checked by native speakers.
- In the lab, each shot has one line. The size and the background are not saved with the work.
- The short video of the Cinematics Lab was recorded before it had subtitles.
- Only the way in Godot was tried. The names for Unity and Unreal come from their manuals.

**Course Large Worlds in Godot**

- All times are from one fast computer (Ryzen 9 7900X, RTX 5070 Ti) at 960 × 540, and they change from run to run. A phone or an old computer was not measured.
- Where fine and coarse land meet, thin gaps can be seen. The lesson names them and tells how games hide them, but does not build it.
- In the forest, old chunks are still removed at once. The video says so.
- The worlds are saved nowhere. The lesson about collected gems points to the course about GDScript for that.
- Recorded and tested with Godot 4.8 on Windows only.

**Course Optimization in Godot**

- All times are from one fast computer (Ryzen 9 7900X, RTX 5070 Ti) at 960 × 540. A phone or an old computer was not measured. The lessons say so, and that learners should compare only their own numbers.
- Times change from run to run, because the processor does not always work at the same speed. In one task, two recordings showed 10 and 17 ms for the same start. The ratio before and after was nearly the same.
- The scenes are made to show one problem clearly. A real game gains less from a single step.
- The land that is cut into parts shows fine lines in the light between the parts. The lesson explains why.
- Recorded and tested with Godot 4.8 on Windows only.

**Course Sound in Godot**

- Nobody has listened to it yet. The sounds, the mix and the videos were checked by measuring: when something is heard, how loud it is, in which ear, and with pictures of the tones. Somebody should listen once, best with headphones.
- The sounds are simple and made by a script. The voice is a made-up language.
- In the videos a sound can be up to about 0.05 seconds early or late, because the silent sound driver works in blocks.
- Recorded and tested with Godot 4.8 on Windows only. Some settings have other names in older versions, such as Random Pitch.
- Recording with a microphone and cutting in Audacity are only mentioned, not shown.

**Course Hitboxes in Godot, and the Hitboxes part of the Physics Lab**

- Recorded and tested with Godot 4.8 on Windows only. Older versions and other systems were not tried.
- The task about online games shows the idea on one computer. It has no real network, no lost messages and no cheaters.
- The time with 400 hurtboxes fell from about 1.1 to 0.9 ms on a Ryzen 9 7900X. A phone or an old computer was not measured.
- Only one task is in 3D, with a robot of simple boxes. Hitboxes that follow the bones of a character are explained, but not shown.
- The lab is a simple model: a strike is one straight box and hits once. We did not find a setting to show all boxes in the pages of Unreal's manual that we read, and the lab says so.
- The lab part has no video yet.

**Course 3D Lighting in Godot**

- It needs Godot 4.8, because of the area light. It was recorded and tested only on Windows with the Forward+ renderer. SDFGI and volumetric fog do not work with the other renderers.
- The finished projects of the two tasks about baked light hold no baked picture. The learner presses Bake Lightmaps once. The lesson says so.
- The times are from an RTX 5070 Ti at 960 × 540. A phone or an old computer was not measured.
- The scenes are made of simple shapes. Lighting real models and characters was not shown.

**Course 2D Lighting in Godot**

- Recorded and tested with Godot 4.8 on Windows with the Forward+ renderer. Other renderers and older versions were not tried. Names in the Inspector can differ.
- The times in the last task are from an RTX 5070 Ti. A phone or an old computer was not measured.
- The videos have no spoken words, only subtitles. The Arabic was not checked by a fluent speaker.
- Dragging a file into the 2D view is done with real mouse events, but the recorder sets the place afterwards, because the window is beside the screen.

**Visual Studio Code**

- Tested on Windows with VS Code 1.148. On Linux the app looks for the `code` command, which was not tested here. On macOS it is only found when that command is on the PATH.
- VS Code starts new folders in Restricted Mode, and the learner has to trust them. The app does not change this.
- The Roblox starter was not run in Roblox Studio. The Python, C# and Godot starters were run. The web starter was only checked for mistakes in its code.
- The steps for Unity, Godot and Unreal follow their official guides. They were not clicked through in each editor.
- The VS Code course was recorded with VS Code 1.148 on Windows. The built-in browser and its debugger are new; older versions do not have them. The steps were not tried on macOS or Linux.
- The videos of the course do not show the setup program, because VS Code was already installed. They show VS Code's own small window for choosing a folder, not the one of Windows. The chat of VS Code is switched off in them.
- In the last part of "Open scripts from Godot", VS Code is opened by the recorder with the project, not by the double click in Godot.
- The GDScript course was recorded with Godot 4.8. The window of the running game is placed on top of the editor afterwards, with a title of ours, "Game window". Its pictures are the real ones of the game.
- In the video about breakpoints, the Debugger also lists "Recorder". That is the helper that makes the video, and learners do not have it.
- The Luau course was recorded with Roblox Studio 0.751 on Windows. A helper plugin writes the scripts, walks the character and holds E. Play, Stop, the menus and the buttons in the game are real clicks. The pointer, the click ring and the yellow frames are drawn afterwards, and the wait after each Play is shortened.
- In these videos the name of the player on the leaderboard is replaced by "Player1", and warnings are switched off in Output, because other plugins on this computer write some.
- The Luau lesson about saving was only run in a local place, where loading fails on purpose. Saving in a published game was not tried, because nothing may be published.
- The projects to download were started in Godot 4.8. They ask for 4.3 or newer, but older versions were not tried.
- Code Lab checks look for words in a script. They do not run it, also when it comes from VS Code.

**Short videos**

- The app in the videos is in English, also for Arabic pages. The subtitles and the text are translated.
- The Arabic subtitles were not reviewed by a fluent speaker.
- A video can look older than the app after a screen changes. Record it again with `scripts/tours/record.mjs`. Since checkpoint 048 the robot in the bones video has a filled body, and an outline in the app.
- The six Godot task videos have no sound. They explain with subtitles, chapters and yellow marks. Their Arabic was not reviewed either.
- Godot shows its own interface in English in the videos. They were made with Godot 4.8; other versions can look different.
- The recorder draws the mouse pointer itself and sends the clicks to the real editor. Small buttons inside the Scene list are pressed by a signal, because Godot asks Windows for the real mouse there.
- Playing was tested in Chromium and in the Windows app, not on macOS, Linux or a real phone.

**Own-engine lessons**

- The course works on Windows only. It was checked with Visual Studio Community 2026. Older versions can have different names or places for some buttons.
- The engine is made for learning. It has no pictures, text or gamepad, and it draws with the processor.
- One sound at a time. A new sound stops the one before it.
- The shared version (Release) was not tried on a computer without Visual Studio. The lesson names the extra download it may need.
- Nobody has followed the course by hand yet.

**Blender lessons**

- Checked with Blender 5.3.1. Other versions can have different names or places for some buttons.
- The exported crate was tested in Unity and Godot. Bringing it into Unreal was not tested, and the lesson says so.
- The lessons use number pad keys and a middle mouse button. The first lesson explains how to turn the view without them, but this was not tried on a laptop.
- Nobody has followed the course by hand yet.

**Audio lessons**

- The Unreal steps follow Epic's 5.4 documentation. They were not run in Unreal.
- The Unity and Godot sound was measured by a program. Nobody has listened to it on speakers or headphones.
- In the test project the Unity mixer and its exposed names were made by a script. The menu steps for exposing a volume follow Unity's names and were not clicked through.
- With the two-second fade the total volume dips or rises a little in the middle, because the two tracks are different.

**Multiplayer lessons**

- The Unreal steps follow Epic's documentation. Unreal is not installed here, so nobody has built them. They are marked "Check in your version".
- The scripts ran in Unity 6.3 with Netcode for GameObjects 2.7.0, and in Godot 4.8. Older or newer versions were not tried.
- All tests used copies of the game on one computer. Nobody has tried two computers or the internet, and the lessons do not explain how to open a router or use a relay service.
- After the host crashes, the other player waited 7 seconds in Godot and 30 seconds in Unity. Joining without a host gave up after 32 seconds in Godot. The lessons say so.
- The scripts ran in scenes made by a program. Nobody has followed the steps by hand yet.

**Game AI lessons**

- The Unreal steps follow Epic's documentation. Unreal is not installed here, so nobody has built them. The patrol lesson is marked "Check in your version".
- The Godot scripts ran in Godot 4.8 and the Unity scripts in Unity 6.3. The lessons are written for Godot 4.3 and Unity 6.0 or newer, and those versions were not tried.
- The scripts ran in scenes made by a program. Nobody has followed the steps by hand yet.
- The new lesson text is in English, like all lessons.

**App name**

- After a new name, the Windows update hook (`src-tauri/windows/hooks.nsh`) must also be told the old name. Without this, an update installs a second copy. The command `node scripts/app-name.mjs` says so.
- An admin can also change the shown name in Appearance. Help texts, the engine plugins and the installers keep the name from `package.json`.

**Arabic**

- A computer wrote the Arabic text. A fluent speaker has not reviewed it.
- Lesson text, questions, chapter sections, glossary definitions, bonus lessons and "Try it in the app" button names are in English on Arabic pages. Longer English paragraphs line up on the right, which is harder to read.
- The ten usability (SUS) statements in the user-testing panel are our own Arabic translation, not a tested Arabic version. Compare Arabic and English scores with care. The report file is in English and does not separate the languages.
- The GameSprout windows inside Unity, Unreal and Godot are in English.
- A project keeps the name and the texts it was made with when the language changes. In the "And / Or" node, OR must be typed in English.
- In Code Lab, exercise names, instructions, hints, the comments in the starting code, the editor's right-click menu and JavaScript error messages are in English.
- The plan features in Admin → Plans & Pricing are edited in English. The Plans page shows the built-in ones in Arabic.
- Rewards, the guide tour and a few other admin settings are edited as raw data (JSON) with English names inside.
- The assistant's lessons are in English. It knows about 600 Arabic game words and phrases. A question with other words can still find nothing or need the "It's about my game" button. The searches in Tutorials, the glossary and the top bar use the same list. There, every word must fit, so a long question often finds less than a single word.
- Messages from the AI engine and the error guide are in English. So are a few account messages with changing parts, and messages from Google and GitHub.
- The "Choose File" button text comes from the web view, so it follows its own language.
- Course titles, reward names and theme names added online have no Arabic.

**GameMaker Starter**

- Made with GameMaker LTS 2026 on Windows, without signing in. Other versions, macOS and Linux were not tried. The Mac shortcut is the usual Mac key.
- The videos have no sound, so the crunch in lesson 6 can only be heard in the game itself.
- Exporting a finished game was not tested, and is not part of the course.
- Whoever used the six old lessons keeps their progress for the lessons 1 to 6, although these teach something else now.
- Code Lab has no exercises for GameMaker.
- The warning below about publishing the online content also applies to these lessons.

**Roblox Studio Starter, Clickteam Fusion Starter, Your First Game Jam and 3D Adventure in Godot**

- Roblox was recorded with Studio 0.751 on Windows. Studio for Mac was not tried. The game was played by one player only, and was not published.
- The videos of Roblox and Clickteam have no sound. The tones can only be heard in the games.
- In the Roblox videos, a helper types the values and the code. The mouse is drawn into the picture. Everything else is Studio itself.
- Clickteam Fusion 2.5 was used on Windows. The pages say that the Free Edition is enough, but other editions and exports were not tried. For its free export, the program names 3 frames, 30 active objects and 150 events. The game of the course has 2 frames.
- The jam game was exported for Windows and for the browser. It was not uploaded anywhere, and not started on macOS, Linux or a phone.
- 3D Adventure in Godot was made with Godot 4.8 on Windows, with the renderer Forward+. Older versions, macOS, Linux and the Compatibility renderer were not tried with it. Its game has no sound.
- Whoever used the old lessons of these courses keeps their progress for the same numbers, although the lessons teach something else now.
- Do not publish the online content with these lessons before an app version that supports them. Older versions expect all four engines in every lesson.

**The nine games of checkpoint 105**

- Made with Godot 4.8 on Windows. Older versions, macOS, Linux, phones and gamepads were not tried. These games have no sound.
- Their balance was measured with simple programs, and not with people. In the stealth game, the second museum is easier than the first one for such a program. The lesson says so.
- The cooking game for two needs a keyboard that notices several keys at once.
- In some videos, something is laid ready so that the scene is short. The subtitle says so each time.

**The eight games of checkpoint 104**

- Made with Godot 4.8 on Windows. Older versions, macOS, Linux, phones and gamepads were not tried. These games have no sound.
- Their balance was measured with simple programs that play, and not with people.
- In some videos, something is laid ready so that the scene is short, such as a fish near the bobber. The subtitle says so each time.
- Nobody else has followed these courses from start to finish yet.

**Farming Game, Dialogue and Quests, and Rhythm Game in Godot**

- Made with Godot 4.8 on Windows. Older versions, macOS, Linux and phones were not tried.
- The videos have no sound, also where a song or voices matter. The texts say so.
- The correction for late speakers was tested with a program that presses late, and not with real wireless headphones.
- Nobody else has followed these courses from start to finish yet.

**Tower Defense, Racing Game and Card Game in Godot**

- Made with Godot 4.8 on Windows. Older versions, macOS, Linux and phones were not tried. The three games have no sound.
- The results of the automatic players change a little each time, because they play very fast or with shuffled cards.
- In some videos the game runs faster, or a thief begins with less health, so that the scene is short. The subtitle says so each time.
- Nobody else has followed these courses from start to finish yet.

**Cinematics Lab**

- The scene is fixed: flat drawings of a hero, a monster and a tower. They do not move, and there is no sound or free camera placement.
- Fades always go to black. A blend uses the end of its shot; in Unity and Unreal two clips overlap instead, so there the cutscene gets shorter.
- A blend goes in a straight line, so the camera can pass very close to a figure on its way.
- Setting names come from the Timeline 1.8 and Cinemachine 3.1 manuals, Epic's Unreal 5.9 documentation and Godot 4.8's class list. They were not tried in the editors. Cinemachine 2, which some projects still use, has other names.
- Godot's manual pages that were read do not describe switching cameras with an AnimationPlayer. The page suggests keyframes on the Current property, because any property can be animated.
- Finished goals are not saved when you leave the page, and shots cannot be exported.

**Animation Lab**

- It animates one box for two seconds. There are no characters, bones or sprite sheets, and easing curves cannot be drawn by hand.
- Engines use their own curves, so the same easing name can move a little differently there.
- No onion skin setting was found in the Unity 6.3 manual or in Epic's Sequencer pages, and the page says so.
- The animation is not saved when you leave the page, and cannot be exported.

**Physics Lab**

- It is a simple 2D model with one crate that cannot tip over. Engines mix the bounce and friction of both surfaces, so their results differ.
- Setting names come from the Unity 6.3 manual, Epic's Unreal 5.9 documentation and Godot 4.8's own class list. Unreal is not installed on this computer now, so its names were not checked in the editor.
- Values and finished goals are not saved when you leave the page, and give no rewards.

**Plans and prices**

- Payments are a demo. The Stripe and app store code still uses the old weekly, monthly and yearly scheme. See SETUP_BILLING.md before taking real payments.
- Anyone can tick "I am a student". Nothing is checked.
- Prices are the same in every country, and have not been compared with real running costs.
- Admins can change prices and feature text, but not plan names or what a plan opens.
- Feature lines that an admin writes have no Arabic.
- Released version 0.9.12, the Stage 6 report and its capture scripts, MVP_AUDIT.md and the online content still show the old names and BHD prices.
- Database error messages still say Learner Plus and Creator Tier, because applied migrations must not change.
- The sample items in the community store still show BHD.

**Free Resources**

- Licences were read by an AI assistant on 24 December 2026. This is not legal advice, and websites can change their terms.
- Pixabay, CraftPix, Sonniss, ZapSplat, TextureCan and SoundImage refuse the link script. They were opened in other ways and must be checked by hand.
- Blender's website shows a bot check, so Blender links to its manual and Phaser links to GitHub.
- Left out because the licence could not be confirmed: Mixamo, Musopen, Font Library, Lospec palettes and Smithsonian Open Access.
- Mixkit does not say whether credit is needed, so the page says to check the licence.

**Project fixes**

- The app cannot see unsaved changes in a code editor. Save there first.
- Files must be UTF-8 text. Visual scripts such as Blueprints cannot be changed.
- Roblox scripts live inside a place file, so they cannot be opened from a folder.
- The chosen folder is forgotten when the app closes. Choose it again to undo an older change.
- Backups stay in the app data folder under `code-backups` and are not removed automatically.

**Local AI engine**

- Tested on one Windows PC with 127 GB of memory. The 4, 6, 8 and 12 GB sizes are based on measured memory use, not on real computers of that size.
- On Linux it was tested with the RPM and the AppImage on Fedora 44 and with the .deb on Ubuntu 24.04, on the processor. The Advanced model, a graphics card on Linux and ARM were not tried.
- The macOS download is listed in the code but has not been run. On macOS a crash of the app can leave `llama-server` running.
- On Linux, an open list is drawn in the desktop's own colors.
- Web and phone versions have lesson search only.
- After a lost connection, the learner has to choose Continue. The app does not try again by itself.
- Before continuing, the app reads the part that is already there. This takes a few seconds for a large model.
- Chats are cleared when you leave the page.

**Tests**

- `pictures-every-role.spec.ts` sometimes waited for ever for a picture that the page had replaced. Each picture now has a 15-second limit, and an empty picture still fails the test. On 25 December 2026 it failed once in a full run: two pictures were not loaded after 15 seconds. The files exist and 24 repeats passed, so it seems to depend on load, but the cause is not proven.

**Content**

- 110 engine menu locations in the older lessons are still marked "Check in your version".

## Admin page for the AI

- The settings and counts belong to one device. An admin cannot change or see other devices from here.
- The web version has no device storage for accounts, so it has no such settings or counts.
- Asking again, or choosing "Ask the AI too", counts as a new question. Game ideas and the first step of "Fix an error" are not counted.
- Someone with full access to the computer's files could change the settings outside the app.

## AppImage

- The tested AppImage was built on Fedora 44, so it needs glibc 2.39 or newer. The ones in releases are built on an older system and were not tried with the AI.
- Released AppImages up to 0.9.12 give their own library settings to browsers and other programs that they open. This is fixed in the code, not yet in a release.

## RPM package

- No release has an RPM yet. Until then, the update panel of an RPM install shows its own version as the latest one.
- The package has no licence and no signature, because the owner has to choose both.
- It needs glibc 2.39 or newer when it is built on Fedora 44.

## Changes to several scripts

- The AI does not suggest changes across scripts. The best model solved 9 of 24 tries, and some wrong answers looked right.
- The scripts that are offered are found by file name. A class in a file with another name has to be opened from the list. The list shows the first 2,000 code files.
- If the computer loses power exactly while the files are being swapped, one can be new and another old. Undo puts all of them back.
- A new script cannot be created here, and scenes, prefabs and settings cannot be changed.

## Joints

- The crate is one heavy point. It cannot turn, there is no air, and only the damping of a spring slows it down. A rope or rod therefore swings for ever.
- In Unreal, a soft constraint pulls only outside its limit, so it is not the same as our spring, which also pushes.
- We found no 2D rope joint in Godot's class list, so the page says that it was not found.
- The setting names come from the manuals. They were not tried in the engines.

## 3D basics

- The box only turns around the axis that points up. Turning around two or three axes is not explained yet.
- The position is the middle of the bottom of the box. New cubes in the engines count from their middle. The page says so.
- The arrows are drawn over the box, as in the engines. The outline of the target is also never hidden.
- The setting names come from the manuals. They were not tried in the engines.

## Bones

- The arm has two bones and is flat. It cannot be animated over time, and learners cannot add bones or use their own character.
- Unity's manual page does not explain Flip. The name comes from the class list of the same package.
- The setting names come from the manuals. They were not tried in the engines.

## Sprite sheets

- The border is the same on all sides, and the gap is the same across and down. Sheets with other spacing, or with frames of different sizes, cannot be cut.
- Your own picture has to be opened again after the app restarts, because it is not saved.
- Unity's manual does not say how to make a clip from the cut pictures, so the page says that it was not found.
- The setting names come from the manuals. They were not tried in the engines.

## Saved work in the labs

- It stays on one device. To move it, use the encrypted backup. Guests cannot make one: they need an account first, which takes their work along.
- Released versions before this fix refuse almost every backup with "Invalid backup state." The files are good. Restore them with a version that has the fix.
- Restoring puts work from the backup back as it was, also when it was changed later. Two works can then have the same name.
- All guests on a device share one list. The card says so.
- Reached goals are not saved.
- Two open web tabs can overwrite each other's list. The last one to save wins.
- App versions before this one refuse a backup that contains saved lab work.

## Saved assistant chats

- Chats are not encrypted. Someone with full access to this computer's files could read them.
- An admin who resets a learner's password could then sign in as that learner and open the chats.
- Code or private details that a learner types into the question box are saved with the question. The page asks not to write passwords.
- Chats are not in the daily copies or in the account backup file, so they cannot be restored.
- While an admin has turned the assistant off, saved chats cannot be opened or deleted. They come back when it is turned on.
- The web version has no accounts on the device, so it cannot save chats.
