# Next steps

## Exact next task

Start Arabic and right-to-left support (section 30 of the brief) with the parts everyone sees first.

1. Add `src/i18n/` with an English and an Arabic file, a small lookup function and a language choice in Settings. Missing Arabic text must fall back to English.
2. Set `lang` and `dir` on the page. Keep code, file paths and error messages left to right.
3. Move the text of the side menu, top bar, Home, Settings and AI Assistant into the language files.
4. Add a test that every English key exists in Arabic, and a browser test of the right-to-left layout on desktop and phone.
5. Mark the Arabic text as unreviewed until a fluent speaker has checked it. Do not claim that lessons are translated.

It is done when those screens can be used in Arabic with no overlapping or cut-off text.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md) from item 2, then make checkpoint 003.
