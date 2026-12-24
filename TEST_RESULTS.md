# Test results

Run on 25 December 2026, on Windows 11 with a Ryzen 9 7900X, 127 GB of memory and an RTX 5070 Ti.

| Check                                 | Result                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| TypeScript, ESLint, Prettier          | Pass                                                                                          |
| Unit tests (Vitest)                   | 158 passed                                                                                    |
| Rust tests                            | 32 passed                                                                                     |
| Rust test with a real model           | 1 passed (checkpoint 002, not repeated since)                                                 |
| Browser tests, desktop and phone size | 167 passed. 3 skipped because they need a live server, 6 because the feature is not on phones |
| Relay tests                           | 5 passed                                                                                      |
| Lesson structure check                | Pass                                                                                          |
| Search for the right guide            | 19 of 19                                                                                      |
| Secret scan of the web build          | Nothing found                                                                                 |

**Real Windows app** (`scripts/native-ai-smoke.mjs`, debug build with its own data folder)

Passed: download 564 MB, cancel, check and unpack, start on the graphics card, switch models, show a guide, answer, stop, refuse an off-topic question, explain an error, find 10 installed programs, close the app with no AI process left, and kill the app with no AI process left.

Also passed with a test project: suggest a fix with the Standard model, compare, apply, keep Windows line endings, refuse to undo over newer work, undo, and refuse three paths outside the project. The real Windows folder dialog was tested separately. It accepted a project folder and refused the whole user folder.

**Arabic**

- 14 screens on desktop and phone size: no sideways scrolling, no cut-off text, no text that is too small, and no English sentences outside lesson titles, sample questions and technical reports.
- The language can be changed and is kept after a reload. The menu panel opens to the left. Error text stays left to right.
- Real Windows app: Home, Settings, Free Resources, Plans and the assistant in Arabic without sideways scrolling, and Arabic kept after a restart.

**Free Resources**

- All 100 links were opened on 24 December 2026. Most answered the link script. Six websites refuse scripts and were opened in other ways.
- Search, type and licence filters, reload, empty result, licence text and links on desktop and phone size.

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

- The AI engine on Linux, macOS or computers with 12 GB of memory or less.
- An installer containing this work. Only a debug build was made.
- The assistant on a real Android phone. Only a phone-sized browser window was used.
- Opening each of the 18 programs. The test checks that they are found.
- Project fixes on Linux and macOS, or while a game engine has the file open.
- Screen readers.
- People: nobody outside the project has tried the assistant yet.
