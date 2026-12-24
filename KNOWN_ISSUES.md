# Known issues

**AI answers**

- Small models make mistakes. They can invent menus and code, even when given a correct guide. This is why checked guides are shown first and the AI is optional.
- The gaming filter is not perfect. On 25 new game questions it accepted 9 straight away; the rest need the "It's about my game" button. It blocked all 25 new questions on other subjects. Some words from that test were added later, so it no longer counts as unseen.
- "Only answers about games" is a filter in the app. The models themselves are general models.
- Arabic answers have not been checked.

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
