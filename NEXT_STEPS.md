# Next steps

## Exact next task

Let the assistant fix an error that needs changes in more than one file (REMAINING_TASKS.md, item 13). Today "Fix it in your project" changes one part of one file.

1. Read `src/features/ai/project-fix.tsx`, `src/features/ai/fix.ts` and `src-tauri/src/project_files.rs`.
2. Measure first: write 6 to 8 small test errors that need two files, and see how often the Standard and Advanced models get them right. If they rarely do, offer guided manual editing of several files and say so.
3. Show every changed file with its own comparison and its own checkbox. Nothing is written before one click on Apply.
4. Write all files or none. When one file changed in the meantime, write nothing. Undo brings all of them back, or refuses when one has newer work.
5. At most 5 files, only inside the chosen project folder, with the same checks as today.
6. Arabic for all new text, Rust tests for all-or-nothing and undo, browser tests, and the Windows app check with a throwaway project.

It is done when a two-file fix can be compared, applied and undone as one step, and the measured results of the models are written in TEST_RESULTS.md.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 033.
