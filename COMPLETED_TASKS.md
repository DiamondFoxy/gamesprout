# Completed tasks

## Checkpoint 001 (24 December 2026)

**AI Assistant** (`/assistant`, desktop, phone and web)

- Ask a question: a checked guide appears word for word when one answers the question. "Ask the AI too" adds the local model.
- Fix an error: paste an error to see the likely cause, the file and the line. "Explain with AI" uses the script you paste.
- Game ideas: names, rules, characters and goals, without a model.
- 18 specialist modes, 11 engine choices, 3 levels.
- Refuses questions that are not about games. Unclear questions get an "It's about my game" button.
- "Ask the AI Assistant" link on lesson task pages. Admins can turn the feature off.

**Local AI engine** (desktop only)

- Four models for 4, 6, 8 and 12 GB computers. The app suggests one for the computer's memory.
- Download with progress and cancel. Size and SHA-256 are checked before use.
- Uses the graphics card or the processor, and only loads one model at a time.
- Shortens its memory, or refuses to start, when the computer is low on free memory.
- On Windows the AI process also ends if the app crashes.

**Offline knowledge pack**

- 37 new guides and 27 new error entries, joined with the lessons and glossary into 1,219 entries.
- `pnpm ai:knowledge` rebuilds it.

**Creative software**

- Engine Connect finds and opens 18 art, audio, coding and engine programs.

**Design**

- "AI Assistant · Dec 2026" board in the Game Dev Learning Figma file, with a copy in `design/ai-assistant/`.
