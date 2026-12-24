# Next steps

## Exact next task

Build safe AI code changes on the **Fix an error** tab (sections 12, 13 and 33 of the brief).

1. In `src-tauri/src/`, add `project_files.rs`. Let the user pick one project folder with the system dialog. Read and write only inside it, and refuse links that lead outside, hidden folders and files over 1 MB.
2. Before each write, copy the original to the app's data folder with the date and a checksum. Add an undo command that refuses when the file has changed since.
3. In `src/features/ai/`, add a comparison view with **Apply** and **Undo**. Never write without a click on Apply.
4. Test path escapes, changed files, undo and cancel. Then add the steps to `scripts/native-ai-smoke.mjs`.

It is done when a wrong line in a copy of a Unity script can be fixed, compared, applied and undone in the real app.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md) from item 2, then make checkpoint 002.
