# Known issues

**AI answers**

- Small models make mistakes. They can invent menus and code, even when given a correct guide. This is why checked guides are shown first and the AI is optional.
- The gaming filter is not perfect. On 25 new game questions it accepted 9 straight away; the rest need the "It's about my game" button. It blocked all 25 new questions on other subjects. Some words from that test were added later, so it no longer counts as unseen.
- "Only answers about games" is a filter in the app. The models themselves are general models.
- Arabic answers have not been checked.
- A suggested fix can be wrong. Standard fixed 6 of 8 short test scripts and Advanced fixed 8 of 8. Longer scripts have not been measured. Read each change before you apply it.

**Arabic**

- A computer wrote the Arabic text. A fluent speaker has not reviewed it.
- Lessons, sign-in and the pages not listed in COMPLETED_TASKS.md are still in English.
- The assistant's lessons and question filter are in English. An Arabic question without English game terms often finds nothing or needs the "It's about my game" button.
- Messages from the account service, the AI engine and the error guide are in English.
- The "Choose File" button text comes from the web view, so it follows its own language.
- Course titles, reward names and theme names added online have no Arabic.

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
- Linux and macOS downloads are listed in the code but have not been run. An AppImage may pass library paths that stop the engine from starting.
- On Linux and macOS a crash of the app can leave `llama-server` running.
- Web and phone versions have lesson search only.
- An interrupted download starts again from the beginning.
- Chats are cleared when you leave the page.

**Tests**

- `pictures-every-role.spec.ts` sometimes waited for ever for a picture that the page had replaced. Each picture now has a 15-second limit, and an empty picture still fails the test. The full suite has passed once since the change.

**Content**

- 110 engine menu locations in the older lessons are still marked "Check in your version".
