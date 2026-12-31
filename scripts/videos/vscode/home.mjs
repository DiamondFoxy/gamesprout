// The settings, the home folder and the environment of a VS Code that only records.
// Nobody's own VS Code is changed or shown.
import * as fs from "node:fs";
import { dirname, resolve } from "node:path";

const { SystemRoot, LOCALAPPDATA, ProgramFiles } = process.env;
const basic = (projects) => ({
  "chat.disableAIFeatures": true,
  "telemetry.telemetryLevel": "off",
  "update.mode": "none",
  "extensions.autoCheckUpdates": false,
  "extensions.autoUpdate": false,
  "workbench.startupEditor": "none",
  "workbench.secondarySideBar.defaultVisibility": "hidden",
  "security.workspace.trust.enabled": false,
  "window.dialogStyle": "custom",
  "files.simpleDialog.enable": true,
  "files.dialog.defaultPath": projects,
  "editor.stickyScroll.enabled": false,
  "editor.fontSize": 16,
  "terminal.integrated.fontSize": 16,
  // Drawn by the graphics card, the first lines are missing in the picture.
  "terminal.integrated.gpuAcceleration": "off",
  "terminal.integrated.defaultProfile.windows": "PowerShell",
  "terminal.integrated.profiles.windows": {
    PowerShell: { source: "PowerShell", args: ["-NoProfile", "-NoLogo"] },
  },
  // Letters are written one by one. VS Code would add its own to them.
  "editor.autoClosingBrackets": "never",
  "editor.autoClosingQuotes": "never",
  "editor.autoIndent": "none",
  "editor.quickSuggestions": { other: "off", comments: "off", strings: "off" },
  "editor.suggestOnTriggerCharacters": false,
  "editor.parameterHints.enabled": false,
  "editor.hover.enabled": "off",
  "workbench.hover.delay": 5000,
  "html.autoClosingTags": false,
  "git.openRepositoryInParentFolders": "never",
});

/** Makes the home folder new, and gives back the environment for VS Code. */
export function codeHome({ home, projects, settings = {} }) {
  fs.mkdirSync(home + "/data/User", { recursive: true });
  for (const path of ["Roaming", "Local"])
    fs.mkdirSync(`${home}/home/AppData/${path}`, { recursive: true });
  fs.writeFileSync(
    home + "/data/User/settings.json",
    JSON.stringify({ ...basic(projects), ...settings }, null, 2),
  );
  const own = resolve(home, "home");
  fs.writeFileSync(
    own + "/.gitconfig",
    "[user]\n\tname = Your Name\n\temail = you@example.com\n[init]\n\tdefaultBranch = main\n[core]\n\tautocrlf = false\n",
  );
  return {
    ...Object.fromEntries(
      Object.entries(process.env).filter(
        // Nothing personal, and nothing that changes how VS Code starts.
        ([key]) =>
          /^(SystemRoot|SystemDrive|windir|ComSpec|PATHEXT|ProgramFiles.*|ProgramData|ProgramW6432|CommonProgram.*|NUMBER_OF_PROCESSORS|PROCESSOR_.*|OS|DriverData|PSModulePath)$/i.test(
            key,
          ),
      ),
    ),
    Path: [
      SystemRoot + "\\System32",
      SystemRoot,
      SystemRoot + "\\System32\\WindowsPowerShell\\v1.0",
      ProgramFiles + "\\Git\\cmd",
      ProgramFiles + "\\dotnet",
      dirname(process.execPath),
      LOCALAPPDATA + "\\Programs\\Microsoft VS Code\\bin",
    ].join(";"),
    USERPROFILE: own,
    HOME: own,
    HOMEDRIVE: "C:",
    HOMEPATH: own.slice(2),
    APPDATA: own + "\\AppData\\Roaming",
    LOCALAPPDATA: own + "\\AppData\\Local",
    TEMP: own + "\\AppData\\Local",
    TMP: own + "\\AppData\\Local",
    USERNAME: "Player",
    GIT_CONFIG_GLOBAL: own + "\\.gitconfig",
    GIT_CONFIG_NOSYSTEM: "1",
    DOTNET_NOLOGO: "1",
    DOTNET_CLI_TELEMETRY_OPTOUT: "1",
    DOTNET_CLI_USE_MSBUILD_SERVER: "0",
    // It would add a certificate to Windows.
    DOTNET_GENERATE_ASPNET_CERTIFICATE: "false",
  };
}
