//! Finds creative and coding software in its usual folders and opens it.
//! Read-only: it looks at folder names and never opens the user's files.
use serde::Serialize;
use std::{env, fs, path::{Path, PathBuf}, process::Command};

struct Tool {
    id: &'static str,
    /// Windows paths below a base folder; `*` matches part of one folder or file name.
    /// The base is an environment variable, or "Steam" for every Steam library.
    windows: &'static [(&'static str, &'static str)],
    /// Command names looked up on PATH (Linux and macOS).
    commands: &'static [&'static str],
}
const TOOLS: &[Tool] = &[
    Tool { id: "blender", windows: &[("ProgramFiles", "Blender Foundation/Blender*/blender-launcher.exe"), ("Steam", "Blender/blender-launcher.exe")], commands: &["blender"] },
    Tool { id: "cascadeur", windows: &[("ProgramFiles", "Cascadeur*/cascadeur.exe")], commands: &["cascadeur"] },
    Tool { id: "blockbench", windows: &[("LOCALAPPDATA", "Programs/Blockbench/Blockbench.exe"), ("ProgramFiles", "Blockbench/Blockbench.exe")], commands: &["blockbench"] },
    Tool { id: "krita", windows: &[("ProgramFiles", "Krita*/bin/krita.exe")], commands: &["krita"] },
    Tool { id: "gimp", windows: &[("ProgramFiles", "GIMP*/bin/gimp*.exe"), ("LOCALAPPDATA", "Programs/GIMP*/bin/gimp*.exe")], commands: &["gimp"] },
    Tool { id: "inkscape", windows: &[("ProgramFiles", "Inkscape/bin/inkscape.exe")], commands: &["inkscape"] },
    Tool { id: "aseprite", windows: &[("ProgramFiles", "Aseprite/Aseprite.exe"), ("Steam", "Aseprite/Aseprite.exe")], commands: &["aseprite"] },
    Tool { id: "audacity", windows: &[("ProgramFiles", "Audacity/Audacity.exe")], commands: &["audacity"] },
    Tool { id: "lmms", windows: &[("ProgramFiles", "LMMS/lmms.exe")], commands: &["lmms"] },
    Tool { id: "reaper", windows: &[("ProgramFiles", "REAPER*/reaper.exe")], commands: &["reaper"] },
    Tool { id: "figma", windows: &[("LOCALAPPDATA", "Figma/Figma.exe"), ("ProgramData", "*/Figma/Figma.exe")], commands: &[] },
    Tool { id: "roblox", windows: &[("LOCALAPPDATA", "Roblox/Versions/*/RobloxStudioBeta.exe"), ("ProgramFiles(x86)", "Roblox/Versions/*/RobloxStudioBeta.exe")], commands: &[] },
    Tool { id: "gamemaker", windows: &[("ProgramFiles", "GameMaker-LTS*/GameMaker-LTS*.exe"), ("ProgramFiles", "GameMaker/GameMaker.exe"), ("ProgramFiles", "GameMaker Studio 2/GameMakerStudio.exe")], commands: &[] },
    Tool { id: "clickteam", windows: &[("ProgramFiles(x86)", "Clickteam Fusion*/mmf2u.exe"), ("Steam", "Clickteam Fusion*/mmf2u.exe")], commands: &[] },
    Tool { id: "vscode", windows: &[("LOCALAPPDATA", "Programs/Microsoft VS Code/Code.exe"), ("ProgramFiles", "Microsoft VS Code/Code.exe")], commands: &["code"] },
    Tool { id: "visualstudio", windows: &[("ProgramFiles", "Microsoft Visual Studio/*/*/Common7/IDE/devenv.exe")], commands: &[] },
    Tool { id: "rider", windows: &[("ProgramFiles", "JetBrains/JetBrains Rider*/bin/rider64.exe"), ("LOCALAPPDATA", "Programs/Rider*/bin/rider64.exe")], commands: &["rider"] },
    Tool { id: "drawio", windows: &[("ProgramFiles", "draw.io/draw.io.exe"), ("LOCALAPPDATA", "Programs/draw.io/draw.io.exe")], commands: &["drawio"] },
    Tool { id: "githubdesktop", windows: &[("LOCALAPPDATA", "GitHubDesktop/GitHubDesktop.exe")], commands: &["github-desktop"] },
];

#[derive(Serialize)]
pub struct Found { id: &'static str, path: String }

fn fits(pattern: &str, name: &str) -> bool {
    let (pattern, name) = (pattern.to_lowercase(), name.to_lowercase());
    match pattern.split_once('*') {
        Some((start, end)) => name.len() >= start.len() + end.len() && name.starts_with(start) && name.ends_with(end),
        None => pattern == name,
    }
}
fn search(base: &Path, pattern: &str) -> Vec<PathBuf> {
    let mut folders = vec![base.to_owned()];
    for part in pattern.split('/') {
        folders = if part.contains('*') {
            folders.iter().filter_map(|folder| fs::read_dir(folder).ok()).flat_map(|entries| entries.flatten())
                .filter(|entry| fits(part, &entry.file_name().to_string_lossy())).map(|entry| entry.path()).collect()
        } else {
            folders.into_iter().map(|folder| folder.join(part)).filter(|path| path.exists()).collect()
        };
    }
    folders.retain(|path| path.is_file());
    // Folder names end in the version, so the last one is the newest.
    folders.sort();
    folders
}
/// Library folders listed in Steam's own libraryfolders.vdf.
fn steam_libraries(list: &str) -> Vec<PathBuf> {
    list.lines().filter_map(|line| {
        let path = line.trim().strip_prefix("\"path\"")?.trim().trim_matches('"').replace("\\\\", "\\");
        Some(Path::new(&path).join("steamapps/common"))
    }).collect()
}
fn bases(name: &str) -> Vec<PathBuf> {
    if name != "Steam" { return env::var_os(name).map(PathBuf::from).into_iter().collect(); }
    let Some(steam) = env::var_os("ProgramFiles(x86)").map(|root| Path::new(&root).join("Steam/steamapps")) else { return Vec::new() };
    let mut found = vec![steam.join("common")];
    found.extend(steam_libraries(&fs::read_to_string(steam.join("libraryfolders.vdf")).unwrap_or_default()));
    found
}
fn locate(tool: &Tool) -> Option<PathBuf> {
    if cfg!(windows) {
        return tool.windows.iter().flat_map(|(base, pattern)| bases(base).into_iter().map(move |base| (base, pattern)))
            .find_map(|(base, pattern)| search(&base, pattern).pop());
    }
    let folders = env::var_os("PATH")?;
    tool.commands.iter().flat_map(|name| env::split_paths(&folders).map(move |folder| folder.join(name)))
        .find(|path| path.is_absolute() && path.is_file())
}

/// Where one listed program is, for other parts of the app.
pub fn path_of(id: &str) -> Option<PathBuf> {
    TOOLS.iter().find(|tool| tool.id == id).and_then(locate)
}

#[tauri::command]
pub async fn detect_software() -> Vec<Found> {
    tauri::async_runtime::spawn_blocking(|| TOOLS.iter().filter_map(|tool| {
        locate(tool).map(|path| Found { id: tool.id, path: path.to_string_lossy().into_owned() })
    }).collect()).await.unwrap_or_default()
}

/// Takes an id, never a path, so the page can only open listed software.
#[tauri::command]
pub async fn open_software(id: String) -> Result<(), String> {
    let tool = TOOLS.iter().find(|tool| tool.id == id).ok_or("Unknown software.")?;
    let path = locate(tool).ok_or("This software was not found. Scan again.")?;
    let mut command = Command::new(&path);
    if let Some(folder) = path.parent() { command.current_dir(folder); }
    crate::host_env::apply(&mut command).spawn().map(|_| ()).map_err(|_| "The software could not be opened.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn finds_the_newest_version_in_a_versioned_folder() {
        let base = tempfile::tempdir().unwrap();
        for version in ["Blender 4.2", "Blender 5.3", "Other"] {
            let folder = base.path().join("Blender Foundation").join(version);
            fs::create_dir_all(&folder).unwrap();
            fs::write(folder.join("blender-launcher.exe"), b"").unwrap();
        }
        let found = search(base.path(), "Blender Foundation/Blender*/blender-launcher.exe");
        assert_eq!(found.len(), 2);
        assert!(found.last().unwrap().to_string_lossy().contains("5.3"));
        assert!(search(base.path(), "Krita*/bin/krita.exe").is_empty());
    }
    #[test]
    fn reads_every_steam_library() {
        let found = steam_libraries("\"0\"\n{\n\t\"path\"\t\t\"E:\\\\SteamLibrary\"\n\t\"label\"\t\"\"\n}");
        assert_eq!(found, [Path::new("E:\\SteamLibrary").join("steamapps/common")]);
    }
    #[test]
    fn only_listed_software_can_be_opened() {
        assert!(tauri::async_runtime::block_on(open_software("cmd.exe".into())).is_err());
    }
    #[test]
    fn lists_software_on_this_computer() {
        for found in tauri::async_runtime::block_on(detect_software()) { println!("{} {}", found.id, found.path); }
    }
}
