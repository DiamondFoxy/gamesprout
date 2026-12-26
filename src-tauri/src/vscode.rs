//! Opens the picked project, or one line of a script in it, in Visual Studio
//! Code. The page names a file inside the project, never a program or a path
//! outside it.
use crate::{project_files::{self, Project}, software};
use std::{ffi::OsString, path::{Path, PathBuf}, process::{Command, Stdio}};
use tauri::State;

const MISSING: &str = "Visual Studio Code was not found. Install it, then try again.";

/// `code <folder> --goto <file>:<line>` opens the folder and shows the line.
fn arguments(root: &Path, file: Option<&Path>, line: u32) -> Vec<OsString> {
    let mut list = vec![OsString::from(project_files::shown(root))];
    if let Some(file) = file {
        list.push("--goto".into());
        list.push(format!("{}:{}", project_files::shown(file), line.max(1)).into());
    }
    list
}

fn start(code: PathBuf, arguments: Vec<OsString>) -> Result<(), String> {
    let mut command = Command::new(code);
    command.args(arguments);
    // The test script uses its own settings folder, not the learner's.
    #[cfg(debug_assertions)]
    if let Some(folder) = std::env::var_os("GAMESPROUT_TEST_VSCODE") {
        let folder = PathBuf::from(folder);
        command.arg("--user-data-dir").arg(folder.join("data"))
            .arg("--extensions-dir").arg(folder.join("extensions"))
            .args(["--remote-debugging-port=19292", "--skip-welcome", "--skip-release-notes", "--disable-updates"]);
    }
    // Set by programs made with Electron. VS Code would start without a window.
    command.env_remove("ELECTRON_RUN_AS_NODE")
        .stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
    let mut child = crate::host_env::apply(&mut command).spawn()
        .map_err(|_| "Visual Studio Code could not be opened.")?;
    std::thread::spawn(move || { let _ = child.wait(); });
    Ok(())
}

#[tauri::command]
pub async fn vscode_found() -> bool {
    tauri::async_runtime::spawn_blocking(|| software::path_of("vscode").is_some()).await.unwrap_or(false)
}
#[tauri::command]
pub async fn vscode_open(project: State<'_, Project>, path: Option<String>, line: Option<u32>) -> Result<(), String> {
    let root = project_files::picked(&project)?;
    project_files::blocking(move || {
        if !root.is_dir() {
            return Err("This folder could not be opened.".into());
        }
        let file = path.map(|path| project_files::inside(&root, &path)).transpose()?;
        let code = software::path_of("vscode").ok_or(MISSING)?;
        start(code, arguments(&root, file.as_deref(), line.unwrap_or(1)))
    }).await
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_line_belongs_to_the_file_and_starts_at_one() {
        let root = Path::new(r"\\?\C:\My Game");
        assert_eq!(arguments(root, None, 9), [r"C:\My Game"]);
        let file = Path::new(r"\\?\C:\My Game\a b.cs");
        assert_eq!(arguments(root, Some(file), 12), [r"C:\My Game", "--goto", r"C:\My Game\a b.cs:12"]);
        assert_eq!(arguments(root, Some(file), 0)[2], r"C:\My Game\a b.cs:1");
    }
}
