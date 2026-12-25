import { invoke } from "@tauri-apps/api/core";
import { msg } from "../../i18n";

export interface ProjectFolder {
  name: string;
  path: string;
}
export interface ProjectFile {
  path: string;
  text: string;
  sha256: string;
}
export interface CodeChange {
  id: string;
  /** The first changed file. */
  path: string;
  /** The other files of the same change. */
  more: { path: string }[];
  time: number;
  undone: boolean;
}
export interface CodeEdit {
  file: ProjectFile;
  text: string;
}
/** The app writes at most this many files in one change. */
export const mostFiles = 5;
export const currentProject = () =>
  invoke<ProjectFolder | null>("project_current");
export const pickProject = () => invoke<ProjectFolder | null>("project_pick");
export const forgetProject = () => invoke("project_forget");
export const findInProject = (name: string) =>
  invoke<string[]>("project_find", { name });
export const listProject = () => invoke<string[]>("project_list");
export const openInProject = (path: string) =>
  invoke<ProjectFile>("project_open", { path });
export const projectChanges = () => invoke<CodeChange[]>("project_changes");
export const undoChange = (id: string) =>
  invoke<CodeChange>("project_undo", { id });
/** Saves all new versions or none. Every file must still be the opened one. */
export const applyChange = (edits: CodeEdit[]) =>
  invoke<CodeChange>("project_apply", {
    edits: edits.map(({ file, text }) => ({
      path: file.path,
      text,
      expected: file.sha256,
    })),
  });

/** What the app can answer, so that it is translated where it is shown. */
export const projectMessages = [
  msg("A backup could not be made, so the file was not changed."),
  msg("Change between 1 and 5 files at a time."),
  msg("Choose a folder."),
  msg("Choose a project folder first."),
  msg("Choose the project folder this change belongs to first."),
  msg("Nothing changed."),
  msg(
    "Some files were changed and could not be put back. Close other programs that use them, then select Undo under Changes made here.",
  ),
  msg("The assistant can only use code files inside the project folder."),
  msg("The backup could not be read."),
  msg("The backup for this change was not found."),
  msg("The backup is damaged, so it was not used. Nothing was changed."),
  msg("The file could not be saved. It was not changed."),
  msg("The new version is larger than 1 MB."),
  msg("The same file was sent twice. Nothing was changed."),
  msg("This change was already undone."),
  msg(
    "This file changed after it was opened. Open it again before you apply a fix.",
  ),
  msg(
    "This file changed after the fix, so undo would remove newer work. Nothing was changed.",
  ),
  msg("This file could not be read."),
  msg("This file is larger than 1 MB."),
  msg("This file is not in the project folder."),
  msg(
    "This file is not saved as UTF-8 text, so the assistant cannot change it safely.",
  ),
  msg("This file is read-only. Make it writable in your editor first."),
  msg("This folder could not be opened."),
  msg("This folder is too wide. Choose the folder of one game project."),
  // From fix.ts, which the test scripts also use without the app.
  msg("The number of open and closed brackets changed. Check them."),
  msg("This changes or removes a large part of the code."),
  msg(
    "This may only skip the code when something is missing. The cause could still be there.",
  ),
  msg(
    "The AI did not return the full code, so its answer was not used. Try again, or edit the code yourself.",
  ),
  msg(
    "The AI did not find anything to change here. The cause may be in another file or in the editor.",
  ),
];
