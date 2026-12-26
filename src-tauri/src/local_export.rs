use std::io::Write;
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_fs::{FsExt, OpenOptions};

#[tauri::command]
pub async fn save_local_export(app: AppHandle, kind: String, body: String) -> Result<bool, String> {
    let (filename, extension, title) = match kind.as_str() {
        "backup" => (
            "game-learning.gdqbackup",
            "gdqbackup",
            "Save encrypted backup",
        ),
        "content" => ("game-learning-content.json", "json", "Export content pack"),
        "theme" => ("game-learning-theme.json", "json", "Export theme"),
        "work" => ("game-lab-work.json", "json", "Export saved lab work"),
        _ => return Err("Unknown export type.".into()),
    };
    if body.len() > 55_000_000 {
        return Err("The export is too large.".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let target = app
            .dialog()
            .file()
            .set_title(title)
            .set_file_name(filename)
            .add_filter(extension, &[extension])
            .blocking_save_file();
        let Some(target) = target else {
            return Ok(false);
        };
        let mut options = OpenOptions::new();
        options.write(true).create(true).truncate(true);
        let mut file = app
            .fs()
            .open(target, options)
            .map_err(|error| error.to_string())?;
        file.write_all(body.as_bytes())
            .map_err(|error| error.to_string())?;
        file.flush().map_err(|error| error.to_string())?;
        Ok(true)
    })
    .await
    .map_err(|error| error.to_string())?
}

/// The endings of a diagram file. draw.io can only change the first two.
const DIAGRAMS: [&str; 6] = ["drawio", "xml", "svg", "png", "pdf", "md"];
/// File names from the page lose everything that a folder or a drive could need.
fn file_name(name: &str) -> String {
    let safe: String = name.chars()
        .map(|sign| if sign.is_alphanumeric() || " -_".contains(sign) { sign } else { ' ' })
        .collect();
    let short: String = safe.split_whitespace().collect::<Vec<_>>().join(" ").chars().take(60).collect();
    if short.is_empty() { "Diagram".into() } else { short }
}

/// Saves a diagram where the learner chooses. `open` then opens the new file in draw.io.
/// The page never names a path.
#[tauri::command]
pub async fn save_diagram(app: AppHandle, name: String, kind: String, body: String, open: bool) -> Result<bool, String> {
    let extension = *DIAGRAMS.iter().find(|item| **item == kind).ok_or("Unknown export type.")?;
    if body.len() > 80_000_000 {
        return Err("The export is too large.".into());
    }
    use base64::Engine;
    let bytes = base64::engine::general_purpose::STANDARD.decode(body).map_err(|_| "Could not save the file.")?;
    tauri::async_runtime::spawn_blocking(move || {
        #[cfg(desktop)]
        let program = if open { Some(crate::software::path_of("drawio").ok_or("draw.io was not found. Install it, then try again.")?) } else { None };
        let file_name = format!("{}.{extension}", file_name(&name));
        // The test script saves without the file window. Released versions leave this out.
        #[cfg(debug_assertions)]
        let given = std::env::var_os("GAMESPROUT_TEST_SAVE")
            .map(|folder| tauri_plugin_fs::FilePath::Path(std::path::Path::new(&folder).join(&file_name)));
        #[cfg(not(debug_assertions))]
        let given: Option<tauri_plugin_fs::FilePath> = None;
        let target = given.or_else(|| app.dialog().file()
            .set_file_name(file_name)
            .add_filter(extension, &[extension])
            .blocking_save_file());
        let Some(target) = target else { return Ok(false) };
        #[cfg(desktop)]
        let path = target.clone().into_path().ok();
        let mut options = OpenOptions::new();
        options.write(true).create(true).truncate(true);
        let mut file = app.fs().open(target, options).map_err(|error| error.to_string())?;
        file.write_all(&bytes).and_then(|_| file.flush()).map_err(|error| error.to_string())?;
        drop(file);
        #[cfg(desktop)]
        if let (Some(program), Some(path)) = (program, path) {
            let mut command = std::process::Command::new(program);
            #[cfg(debug_assertions)]
            if let Some(folder) = std::env::var_os("GAMESPROUT_TEST_DRAWIO") {
                command.arg("--user-data-dir").arg(folder).arg("--remote-debugging-port=19293");
            }
            command.arg(path)
                // Set by programs made with Electron. draw.io would start without a window.
                .env_remove("ELECTRON_RUN_AS_NODE")
                .stdin(std::process::Stdio::null()).stdout(std::process::Stdio::null()).stderr(std::process::Stdio::null());
            let mut child = crate::host_env::apply(&mut command).spawn().map_err(|_| "draw.io could not be opened.")?;
            std::thread::spawn(move || { let _ = child.wait(); });
        }
        #[cfg(not(desktop))]
        let _ = open;
        Ok(true)
    })
    .await
    .map_err(|error| error.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn diagram_names_cannot_leave_the_folder() {
        assert_eq!(file_name("My game: level 1/2"), "My game level 1 2");
        assert_eq!(file_name("../../..\\secret.txt"), "secret txt");
        assert_eq!(file_name("خطة اللعبة"), "خطة اللعبة");
        assert_eq!(file_name("///"), "Diagram");
        assert_eq!(file_name(&"a".repeat(200)).len(), 60);
    }
}
