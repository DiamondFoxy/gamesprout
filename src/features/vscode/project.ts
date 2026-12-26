import { invoke } from "@tauri-apps/api/core";
import { strToU8, zipSync } from "fflate";
import { useQuery } from "@tanstack/react-query";
import { appConfig } from "../../app.config";
import { msg } from "../../i18n";
import type { ProjectFolder } from "../ai/project";
import { downloadBlob } from "../pro/downloads";
import { platform } from "../pro/platform";
import { fileName, languages, type Exercise } from "../lab/model";

/** File names in the project, with their text. */
export type ProjectFiles = Record<string, string>;

export function useVsCode() {
  return useQuery({
    queryKey: ["vscode"],
    enabled: platform === "desktop",
    networkMode: "always",
    queryFn: () => invoke<boolean>("vscode_found"),
  });
}
/** Opens the chosen project folder, or one line of a file in it. */
export const openInVsCode = (path?: string, line?: number) =>
  invoke("vscode_open", { path, line });

/** Makes a project folder on a computer. Elsewhere it downloads a ZIP file.
 *  Returns nothing when the learner closes the folder window. */
export async function createProject(
  name: string,
  files: ProjectFiles,
): Promise<ProjectFolder | "zip" | null> {
  if (platform === "desktop")
    return invoke<ProjectFolder | null>("project_create", {
      name,
      files: Object.entries(files).map(([path, text]) => ({ path, text })),
    });
  const folder = name.trim();
  const zip = zipSync({
    [folder]: Object.fromEntries(
      Object.entries(files).map(([path, text]) => [path, strToU8(text)]),
    ),
  });
  downloadBlob(new Blob([zip], { type: "application/zip" }), folder + ".zip");
  return "zip";
}

/** Folder names allow letters, numbers, spaces, - and _. */
export const folderName = (text: string) =>
  text
    .replace(/[^\p{L}\p{N} _-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60)
    .trim() || "Game";

/** An exercise as a project: the learner's script and what it has to do. */
export function exerciseFiles(exercise: Exercise, code: string): ProjectFiles {
  // Unity wants the file to have the name of its class.
  const own =
    exercise.language === "csharp" &&
    /\bclass\s+([A-Za-z_]\w{0,60})/.exec(code)?.[1];
  const script = own ? own + ".cs" : fileName(exercise.language);
  // A node plan is text, not code.
  const file = script.endsWith(".txt") ? "node-plan.md" : script;
  const extension = {
    csharp: "ms-dotnettools.csharp",
    cpp: "ms-vscode.cpptools",
    gdscript: "geequlim.godot-tools",
    javascript: "",
    blueprint: "",
  }[exercise.language];
  return {
    [file]: code,
    "README.md": [
      `# ${exercise.title}`,
      "",
      exercise.instructions,
      "",
      "## The checks look for",
      "",
      ...exercise.tests.map(({ token }) => "- `" + token + "`"),
      "",
      "## Finish it",
      "",
      `1. Change \`${file}\` and save it.`,
      `2. In ${appConfig.name}, open Code Lab and choose this exercise.`,
      "3. Select Import a script and choose the file. Then select Run checks.",
      "",
      `Language: ${languages[exercise.language]}`,
      "",
    ].join("\n"),
    ...(extension && {
      ".vscode/extensions.json":
        JSON.stringify({ recommendations: [extension] }, null, 2) + "\n",
    }),
  };
}

/** Reads a script that the learner chose. */
export async function readScript(file: File) {
  if (file.size > 90_000)
    throw Error("Keep the script under 30,000 characters.");
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
  } catch {
    throw Error("This file is not text. Choose a script.");
  }
  if (text.includes("\0"))
    throw Error("This file is not text. Choose a script.");
  if (text.length > 30_000)
    throw Error("Keep the script under 30,000 characters.");
  return text;
}
export const scriptTypes = {
  csharp: [".cs"],
  cpp: [".cpp", ".cc", ".h", ".hpp"],
  gdscript: [".gd"],
  javascript: [".js", ".mjs"],
  blueprint: [".txt", ".md"],
} as const;
/** The Code Lab language of a file, by its ending. */
export const scriptLanguage = (name: string) =>
  (Object.keys(scriptTypes) as (keyof typeof scriptTypes)[]).find((language) =>
    scriptTypes[language].some((end) => name.toLowerCase().endsWith(end)),
  );

/** What the app can answer, so that it is translated where it is shown. */
export const vsCodeMessages = [
  msg("Visual Studio Code was not found. Install it, then try again."),
  msg("Visual Studio Code could not be opened."),
  msg("Use 1 to 60 letters, numbers, spaces, - or _ for the name."),
  msg("The project could not be created here. Choose another folder."),
  msg("This project has a file that is not allowed."),
  msg("A folder with this name is already there. Choose another name."),
  msg("This file is not text. Choose a script."),
  msg("Choose a script file: .cs, .cpp, .h, .gd, .js or .txt."),
];
