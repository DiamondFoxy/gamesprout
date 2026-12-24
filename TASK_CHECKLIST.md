# Task checklist

Numbers are the sections of the brief. **Done** means built and tested on this Windows PC. **Partial** means some of it works. **Before** means the app had it before this work started.

| Section | Topic                          | State   | Notes                                                                                                                                                             |
| ------- | ------------------------------ | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3       | Keep the stack and features    | Done    | Same stack. All earlier browser tests still pass.                                                                                                                 |
| 3       | Configurable branding          | Partial | Name is in `src/app.config.ts`, but 5 more files still contain it.                                                                                                |
| 4       | Many engines                   | Partial | Plugins for Unity, Unreal and Godot. Others: see [APP_COMPATIBILITY.md](APP_COMPATIBILITY.md).                                                                    |
| 5       | Creative software              | Partial | Finds and opens 18 programs. It does not control them.                                                                                                            |
| 6       | Figma designs                  | Partial | AI screens added to the design file. No design system of components yet.                                                                                          |
| 7       | Screenshots and videos         | Partial | 6 new screenshots. No new videos. Earlier engine photos and clips remain.                                                                                         |
| 8–9     | Gaming-only local AI           | Done    | 4 model sizes, CPU or GPU, stop, turn off, one model at a time. Windows only so far.                                                                              |
| 10      | Search with sources            | Done    | 1,220 offline entries. Sources are listed under each answer.                                                                                                      |
| 11      | 18 specialist modes            | Done    | These change the instructions. They all use the same model.                                                                                                       |
| 12–13   | Debugging workspace            | Done    | Finds the script, suggests a fix, compares, applies, backs up and undoes. One file at a time. Windows only so far.                                                |
| 14–17   | Interactive lessons and coding | Before  | Lessons, chapters, Code Lab and visual editor.                                                                                                                    |
| 18–23   | Physics, animation, cinematics | Partial | Short text guides only. No interactive workspaces.                                                                                                                |
| 24–26   | Audio, game AI, multiplayer    | Partial | Short text guides only.                                                                                                                                           |
| 27      | Build your own engine          | Partial | Two text guides. No course.                                                                                                                                       |
| 28      | Projects and publishing        | Partial | Text guides and existing projects.                                                                                                                                |
| 29      | Free-resource directory        | Done    | 50 websites and tools with licence, credit rule, paid-game rule and the date checked.                                                                             |
| 29      | Idea and name generator        | Done    | Works offline and without a model.                                                                                                                                |
| 30      | English and Arabic             | Partial | Menu, top bar, Home, Settings, More, Free Resources and AI Assistant are in Arabic, right to left. The Arabic is unreviewed. Lessons and other pages are English. |
| 31      | Suggested pricing              | Partial | Free, Student, Plus and Pro with yearly discount, editable by admins. Payments are a demo. No regional prices, store billing, online AI or own API key yet.       |
| 32      | All systems, Linux packages    | Partial | Existing: Windows, `.deb`, AppImage, Android, web. No new formats.                                                                                                |
| 33–34   | AI permissions and security    | Partial | One project folder that the user picks and can remove. Writing needs a click on Apply. Local address, random key, checked downloads.                              |
| 35      | Admin dashboard                | Partial | Admins can turn the assistant on or off. No AI usage view.                                                                                                        |
| 36      | Tests and benchmarks           | Partial | See [TEST_RESULTS.md](TEST_RESULTS.md) and [AI_BENCHMARKS.md](AI_BENCHMARKS.md).                                                                                  |
| 37–39   | Checkpoints and ZIP            | Done    | Repeat at each milestone.                                                                                                                                         |
| 40      | Repository files               | Partial | `LICENSE` waits for the owner's choice.                                                                                                                           |
