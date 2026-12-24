# Test results

Run on 24 December 2026, on Windows 11 with a Ryzen 9 7900X, 127 GB of memory and an RTX 5070 Ti.

| Check                                 | Result                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------- |
| TypeScript, ESLint, Prettier          | Pass                                                                                          |
| Unit tests (Vitest)                   | 146 passed                                                                                    |
| Rust tests                            | 32 passed                                                                                     |
| Rust test with a real model           | 1 passed                                                                                      |
| Browser tests, desktop and phone size | 146 passed. 3 skipped because they need a live server, 5 because the feature is not on phones |
| Relay tests                           | 5 passed                                                                                      |
| Lesson structure check                | Pass                                                                                          |
| Search for the right guide            | 16 of 16                                                                                      |
| Secret scan of the web build          | Nothing found                                                                                 |

**Real Windows app** (`scripts/native-ai-smoke.mjs`, debug build with its own data folder)

Passed: download 564 MB, cancel, check and unpack, start on the graphics card, switch models, show a guide, answer, stop, refuse an off-topic question, explain an error, find 10 installed programs, close the app with no AI process left, and kill the app with no AI process left.

Also passed with a test project: suggest a fix with the Standard model, compare, apply, keep Windows line endings, refuse to undo over newer work, undo, and refuse three paths outside the project. The real Windows folder dialog was tested separately. It accepted a project folder and refused the whole user folder.

**Arabic**

- 12 screens on desktop and phone size: no sideways scrolling, no cut-off text, no text that is too small, and no English sentences outside lesson titles, sample questions and technical reports.
- The language can be changed and is kept after a reload. The menu panel opens to the left. Error text stays left to right.
- Real Windows app: Home, Settings and the assistant in Arabic without sideways scrolling, and Arabic kept after a restart.

**Not tested**

- The Arabic wording, by a fluent speaker.
- Arabic on Linux, macOS or a real phone, or with the app's custom fonts and right-hand side menu.

- The AI engine on Linux, macOS or computers with 12 GB of memory or less.
- An installer containing this work. Only a debug build was made.
- The assistant on a real Android phone. Only a phone-sized browser window was used.
- Opening each of the 18 programs. The test checks that they are found.
- Project fixes on Linux and macOS, or while a game engine has the file open.
- Screen readers.
- People: nobody outside the project has tried the assistant yet.
