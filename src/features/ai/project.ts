import { invoke } from "@tauri-apps/api/core";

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
  path: string;
  time: number;
  undone: boolean;
}
export const currentProject = () =>
  invoke<ProjectFolder | null>("project_current");
export const pickProject = () => invoke<ProjectFolder | null>("project_pick");
export const forgetProject = () => invoke("project_forget");
export const findInProject = (name: string) =>
  invoke<string[]>("project_find", { name });
export const openInProject = (path: string) =>
  invoke<ProjectFile>("project_open", { path });
export const projectChanges = () => invoke<CodeChange[]>("project_changes");
export const undoChange = (id: string) =>
  invoke<CodeChange>("project_undo", { id });
/** Saves a new version, only if the file is still the one that was opened. */
export const applyChange = (file: ProjectFile, text: string) =>
  invoke<CodeChange>("project_apply", {
    path: file.path,
    text,
    expected: file.sha256,
  });
