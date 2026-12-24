//! Lets the assistant change code in one project folder that the user picks.
//!
//! The folder is chosen in a system dialog opened here, so the web view cannot
//! name one itself. Every path is checked again on each call. A copy of the
//! original is saved and read back before a file is replaced.
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::Write,
    path::{Component, Path, PathBuf},
    sync::Mutex,
    time::{SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Manager, State};

const MAX_FILE: u64 = 1024 * 1024;
const CODE: &[&str] = &[
    "cs", "gd", "gdshader", "shader", "hlsl", "glsl", "cginc", "cpp", "cc", "c", "h", "hpp", "inl",
    "lua", "luau", "js", "ts", "py", "gml", "rs", "java", "kt",
];
/// Folders that editors generate. Changes there would be lost.
const GENERATED: &[&str] = &[
    "library", "temp", "obj", "bin", "logs", "binaries", "intermediate", "saved", "deriveddatacache",
    "node_modules", "target", "build", "packagecache",
];
const CHANGED: &str = "This file changed after it was opened. Open it again before you apply a fix.";

/// The folder the user picked. It is forgotten when the app closes.
#[derive(Default)]
pub struct Project(Mutex<Option<PathBuf>>);

#[derive(Serialize)]
pub struct Folder {
    name: String,
    path: String,
}
#[derive(Serialize, Debug)]
pub struct OpenFile {
    path: String,
    text: String,
    sha256: String,
}
#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Change {
    id: String,
    root: String,
    path: String,
    /// Milliseconds since 1970.
    time: u64,
    before: String,
    after: String,
    undone: bool,
}

fn hash(bytes: &[u8]) -> String {
    Sha256::digest(bytes).iter().map(|byte| format!("{byte:02x}")).collect()
}

/// Windows adds `\\?\` to full paths. People do not need to see it.
fn shown(path: &Path) -> String {
    let text = path.display().to_string();
    match text.strip_prefix(r"\\?\UNC\") {
        Some(rest) => format!(r"\\{rest}"),
        None => text.strip_prefix(r"\\?\").unwrap_or(&text).to_owned(),
    }
}

fn check_root(path: &Path, private: &[PathBuf]) -> Result<PathBuf, String> {
    let root = path.canonicalize().map_err(|_| "This folder could not be opened.")?;
    if !root.is_dir() {
        return Err("Choose a folder.".into());
    }
    let too_wide = root.parent().is_none()
        || private.iter().filter_map(|folder| folder.canonicalize().ok())
            .any(|folder| folder.starts_with(&root));
    if too_wide {
        return Err("This folder is too wide. Choose the folder of one game project.".into());
    }
    Ok(root)
}

fn allowed_parts(path: &Path) -> bool {
    path.components().all(|part| match part {
        Component::Normal(name) => name.to_str().is_some_and(|name| {
            !name.starts_with('.') && !name.contains(':') && !GENERATED.contains(&name.to_ascii_lowercase().as_str())
        }),
        _ => false,
    })
}

fn is_code(path: &Path) -> bool {
    path.extension().and_then(|end| end.to_str())
        .is_some_and(|end| CODE.contains(&end.to_ascii_lowercase().as_str()))
}

/// Turns a path from the web view into a real file inside the project.
fn inside(root: &Path, relative: &str) -> Result<PathBuf, String> {
    const OUTSIDE: &str = "The assistant can only use code files inside the project folder.";
    let relative = Path::new(relative);
    if relative.as_os_str().is_empty() || !allowed_parts(relative) {
        return Err(OUTSIDE.into());
    }
    let full = root.join(relative).canonicalize().map_err(|_| "This file is not in the project folder.")?;
    // Checked after links are followed, so a link cannot lead out.
    let real = full.strip_prefix(root).map_err(|_| OUTSIDE)?;
    if !allowed_parts(real) || !is_code(&full) || !full.is_file() {
        return Err(OUTSIDE.into());
    }
    Ok(full)
}

fn read_bytes(file: &Path) -> Result<Vec<u8>, String> {
    let size = fs::metadata(file).map_err(|_| "This file could not be read.")?.len();
    if size > MAX_FILE {
        return Err("This file is larger than 1 MB.".into());
    }
    fs::read(file).map_err(|_| "This file could not be read.".into())
}

fn open_file(root: &Path, relative: &str) -> Result<OpenFile, String> {
    let file = inside(root, relative)?;
    let bytes = read_bytes(&file)?;
    let sha256 = hash(&bytes);
    let text = String::from_utf8(bytes)
        .map_err(|_| "This file is not saved as UTF-8 text, so the assistant cannot change it safely.")?;
    Ok(OpenFile { path: relative.replace('\\', "/"), text, sha256 })
}

/// Writes next to the file and then swaps, so a crash never leaves half a file.
fn replace(file: &Path, bytes: &[u8]) -> Result<(), String> {
    const FAILED: &str = "The file could not be saved. It was not changed.";
    let permissions = fs::metadata(file).map_err(|_| FAILED)?.permissions();
    if permissions.readonly() {
        return Err("This file is read-only. Make it writable in your editor first.".into());
    }
    let mut draft = tempfile::NamedTempFile::new_in(file.parent().ok_or(FAILED)?).map_err(|_| FAILED)?;
    draft.write_all(bytes).and_then(|()| draft.as_file().sync_all()).map_err(|_| FAILED)?;
    #[cfg(unix)]
    fs::set_permissions(draft.path(), permissions).map_err(|_| FAILED)?;
    draft.persist(file).map_err(|_| FAILED)?;
    Ok(())
}

fn save_record(backups: &Path, change: &Change) -> Result<(), String> {
    const FAILED: &str = "The change record could not be saved.";
    let folder = backups.join(&change.id);
    let mut draft = tempfile::NamedTempFile::new_in(&folder).map_err(|_| FAILED)?;
    draft.write_all(&serde_json::to_vec_pretty(change).map_err(|_| FAILED)?).map_err(|_| FAILED)?;
    draft.persist(folder.join("change.json")).map_err(|_| FAILED)?;
    Ok(())
}

fn apply(root: &Path, backups: &Path, relative: &str, text: &str, expected: &str) -> Result<Change, String> {
    const NO_BACKUP: &str = "A backup could not be made, so the file was not changed.";
    let file = inside(root, relative)?;
    if text.len() as u64 > MAX_FILE {
        return Err("The new version is larger than 1 MB.".into());
    }
    let original = read_bytes(&file)?;
    let before = hash(&original);
    if before != expected {
        return Err(CHANGED.into());
    }
    let after = hash(text.as_bytes());
    if after == before {
        return Err("Nothing changed.".into());
    }
    let change = Change {
        id: uuid::Uuid::new_v4().to_string(),
        root: shown(root),
        path: relative.replace('\\', "/"),
        time: SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |time| time.as_millis() as u64),
        before,
        after,
        undone: false,
    };
    let folder = backups.join(&change.id);
    fs::create_dir_all(&folder).map_err(|_| NO_BACKUP)?;
    let copy = folder.join("original");
    let saved = fs::write(&copy, &original).is_ok()
        && fs::read(&copy).is_ok_and(|bytes| hash(&bytes) == change.before)
        && save_record(backups, &change).is_ok();
    // The file is read again last, in case the editor saved it meanwhile.
    let result = if !saved {
        Err(NO_BACKUP.into())
    } else if hash(&read_bytes(&file)?) != change.before {
        Err(CHANGED.into())
    } else {
        replace(&file, text.as_bytes())
    };
    if let Err(error) = result {
        let _ = fs::remove_dir_all(&folder);
        return Err(error);
    }
    Ok(change)
}

fn record(backups: &Path, id: &str) -> Option<Change> {
    let id = uuid::Uuid::parse_str(id).ok()?.to_string();
    serde_json::from_slice(&fs::read(backups.join(id).join("change.json")).ok()?).ok()
}

fn undo(root: &Path, backups: &Path, id: &str) -> Result<Change, String> {
    let mut change = record(backups, id).ok_or("The backup for this change was not found.")?;
    if change.root != shown(root) {
        return Err("Choose the project folder this change belongs to first.".into());
    }
    if change.undone {
        return Err("This change was already undone.".into());
    }
    let file = inside(root, &change.path)?;
    if hash(&read_bytes(&file)?) != change.after {
        return Err("This file changed after the fix, so undo would remove newer work. Nothing was changed.".into());
    }
    let original = fs::read(backups.join(&change.id).join("original")).map_err(|_| "The backup could not be read.")?;
    if hash(&original) != change.before {
        return Err("The backup is damaged, so it was not used. Nothing was changed.".into());
    }
    replace(&file, &original)?;
    change.undone = true;
    // The file is already restored. A second undo is refused by its checksum.
    let _ = save_record(backups, &change);
    Ok(change)
}

fn changes(root: &Path, backups: &Path) -> Vec<Change> {
    let root = shown(root);
    let mut found: Vec<Change> = fs::read_dir(backups).into_iter().flatten().flatten()
        .filter_map(|entry| record(backups, entry.file_name().to_str()?))
        .filter(|change| change.root == root)
        .collect();
    found.sort_by_key(|change| std::cmp::Reverse(change.time));
    found.truncate(20);
    found
}

/// Finds the script an error names. Errors use full, project or short paths.
fn find(root: &Path, named: &str) -> Vec<String> {
    let mut named = named.trim().trim_start_matches("res://").replace('\\', "/");
    let base = shown(root).replace('\\', "/") + "/";
    if named.get(..base.len()).is_some_and(|start| start.eq_ignore_ascii_case(&base)) {
        named.drain(..base.len());
    }
    if inside(root, &named).is_ok() {
        return vec![named];
    }
    let Some(name) = named.rsplit('/').next().filter(|name| !name.is_empty()).map(str::to_lowercase) else { return vec![] };
    let mut found = Vec::new();
    let mut folders = vec![(root.to_owned(), 0)];
    let mut seen = 0;
    while let Some((folder, depth)) = folders.pop() {
        for entry in fs::read_dir(folder).into_iter().flatten().flatten() {
            seen += 1;
            if seen > 50_000 || found.len() == 10 {
                folders.clear();
                break;
            }
            let path = entry.path();
            let (Ok(kind), Ok(relative)) = (entry.file_type(), path.strip_prefix(root)) else { continue };
            if !allowed_parts(relative) {
                continue;
            }
            if kind.is_dir() && depth < 16 {
                folders.push((path, depth + 1));
            } else if kind.is_file() && is_code(&path) && entry.file_name().to_string_lossy().to_lowercase() == name {
                found.push(relative.to_string_lossy().replace('\\', "/"));
            }
        }
    }
    found.sort();
    found
}

fn picked(project: &State<'_, Project>) -> Result<PathBuf, String> {
    project.0.lock().unwrap_or_else(|error| error.into_inner()).clone()
        .ok_or_else(|| "Choose a project folder first.".into())
}
fn backups(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_local_data_dir().map(|path| path.join("code-backups"))
        .map_err(|_| "Could not find the app data folder.".into())
}
fn folder(root: &Path) -> Folder {
    Folder {
        name: root.file_name().map_or_else(|| shown(root), |name| name.to_string_lossy().into_owned()),
        path: shown(root),
    }
}
async fn blocking<T: Send + 'static>(work: impl FnOnce() -> Result<T, String> + Send + 'static) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(work).await.map_err(|_| "The file task stopped early.".to_owned())?
}

fn ask_for_folder(app: &AppHandle) -> Option<PathBuf> {
    // Lets the test script pick a folder. Released versions leave this out.
    #[cfg(debug_assertions)]
    if let Some(path) = std::env::var_os("GAMESPROUT_TEST_PROJECT") {
        return Some(path.into());
    }
    use tauri_plugin_dialog::DialogExt;
    let mut dialog = app.dialog().file().set_title("Choose your game project folder");
    if let Some(window) = app.get_webview_window("main") {
        dialog = dialog.set_parent(&window);
    }
    dialog.blocking_pick_folder()?.into_path().ok()
}

#[tauri::command]
pub async fn project_pick(app: AppHandle) -> Result<Option<Folder>, String> {
    blocking(move || {
        let Some(path) = ask_for_folder(&app) else { return Ok(None) };
        let paths = app.path();
        let private: Vec<PathBuf> = [paths.home_dir(), paths.app_data_dir(), paths.app_local_data_dir(), paths.document_dir(), paths.desktop_dir()]
            .into_iter().flatten().collect();
        let root = check_root(&path, &private)?;
        let answer = folder(&root);
        *app.state::<Project>().0.lock().unwrap_or_else(|error| error.into_inner()) = Some(root);
        Ok(Some(answer))
    }).await
}
#[tauri::command]
pub fn project_current(project: State<'_, Project>) -> Option<Folder> {
    picked(&project).ok().map(|root| folder(&root))
}
#[tauri::command]
pub fn project_forget(project: State<'_, Project>) {
    *project.0.lock().unwrap_or_else(|error| error.into_inner()) = None;
}
#[tauri::command]
pub async fn project_find(project: State<'_, Project>, name: String) -> Result<Vec<String>, String> {
    let root = picked(&project)?;
    blocking(move || Ok(find(&root, &name))).await
}
#[tauri::command]
pub async fn project_open(project: State<'_, Project>, path: String) -> Result<OpenFile, String> {
    let root = picked(&project)?;
    blocking(move || open_file(&root, &path)).await
}
#[tauri::command]
pub async fn project_apply(app: AppHandle, project: State<'_, Project>, path: String, text: String, expected: String) -> Result<Change, String> {
    let (root, backups) = (picked(&project)?, backups(&app)?);
    blocking(move || apply(&root, &backups, &path, &text, &expected)).await
}
#[tauri::command]
pub async fn project_undo(app: AppHandle, project: State<'_, Project>, id: String) -> Result<Change, String> {
    let (root, backups) = (picked(&project)?, backups(&app)?);
    blocking(move || undo(&root, &backups, &id)).await
}
#[tauri::command]
pub async fn project_changes(app: AppHandle, project: State<'_, Project>) -> Result<Vec<Change>, String> {
    let (root, backups) = (picked(&project)?, backups(&app)?);
    blocking(move || Ok(changes(&root, &backups))).await
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Setup {
        _dir: tempfile::TempDir,
        root: PathBuf,
        backups: PathBuf,
        outside: PathBuf,
    }
    fn setup() -> Setup {
        let dir = tempfile::tempdir().unwrap();
        let base = dir.path().canonicalize().unwrap();
        let root = base.join("Game");
        for folder in ["Assets/Scripts", "Library", ".git"] {
            fs::create_dir_all(root.join(folder)).unwrap();
        }
        fs::write(root.join("Assets/Player.cs"), "one\r\ntwo\r\n").unwrap();
        fs::write(root.join("Assets/notes.txt"), "text").unwrap();
        fs::write(root.join("Library/Cache.cs"), "cache").unwrap();
        fs::write(root.join(".git/hook.py"), "hook").unwrap();
        let outside = base.join("Secret");
        fs::create_dir_all(&outside).unwrap();
        fs::write(outside.join("Private.cs"), "private").unwrap();
        Setup { root, backups: base.join("backups"), outside, _dir: dir }
    }

    #[test]
    fn refuses_paths_outside_the_project() {
        let s = setup();
        let full = s.outside.join("Private.cs").display().to_string();
        for path in [
            "", ".", "..", "../Secret/Private.cs", "Assets/../../Secret/Private.cs", "Assets/../Assets/Player.cs",
            "/etc/passwd.py", r"\\server\share\a.cs", "C:/Windows/a.cs", "C:a.cs", &full,
            "Assets/Player.cs:hidden.cs", "Assets/notes.txt", "Assets", "Library/Cache.cs", "LIBRARY/Cache.cs",
            ".git/hook.py", "Assets/Missing.cs",
        ] {
            assert!(open_file(&s.root, path).is_err(), "{path} was opened");
            assert!(apply(&s.root, &s.backups, path, "x", &hash(b"private")).is_err(), "{path} was changed");
        }
        assert_eq!(fs::read(s.outside.join("Private.cs")).unwrap(), b"private");
        assert_eq!(open_file(&s.root, "Assets/Player.cs").unwrap().text, "one\r\ntwo\r\n");
    }

    /// Makes a folder link. Windows junctions need no special rights.
    fn link(target: &Path, at: &Path) {
        #[cfg(windows)]
        assert!(std::process::Command::new("cmd").args(["/C", "mklink", "/J"])
            .arg(shown(at)).arg(shown(target)).output().unwrap().status.success());
        #[cfg(unix)]
        std::os::unix::fs::symlink(target, at).unwrap();
    }
    #[test]
    fn links_cannot_lead_out_or_into_hidden_folders() {
        let s = setup();
        link(&s.outside, &s.root.join("Assets/Linked"));
        link(&s.root.join(".git"), &s.root.join("Assets/Hooks"));
        assert!(s.root.join("Assets/Linked/Private.cs").is_file());
        assert!(open_file(&s.root, "Assets/Linked/Private.cs").is_err());
        assert!(open_file(&s.root, "Assets/Hooks/hook.py").is_err());
        assert!(find(&s.root, "Private.cs").is_empty());
    }

    #[test]
    fn applies_with_a_backup_and_undoes() {
        let s = setup();
        let open = open_file(&s.root, "Assets/Player.cs").unwrap();
        let change = apply(&s.root, &s.backups, &open.path, "one\r\nfixed\r\n", &open.sha256).unwrap();
        let file = s.root.join("Assets/Player.cs");
        assert_eq!(fs::read(&file).unwrap(), b"one\r\nfixed\r\n");
        assert_eq!(fs::read(s.backups.join(&change.id).join("original")).unwrap(), b"one\r\ntwo\r\n");
        assert_eq!(changes(&s.root, &s.backups).len(), 1);
        assert!(changes(&s.outside, &s.backups).is_empty());
        assert!(undo(&s.outside, &s.backups, &change.id).is_err());
        assert!(undo(&s.root, &s.backups, &change.id).unwrap().undone);
        assert_eq!(fs::read(&file).unwrap(), b"one\r\ntwo\r\n");
        assert!(undo(&s.root, &s.backups, &change.id).is_err());
        // No draft files stay in the project.
        assert_eq!(fs::read_dir(s.root.join("Assets")).unwrap().count(), 3);
    }

    #[test]
    fn never_overwrites_newer_work() {
        let s = setup();
        let file = s.root.join("Assets/Player.cs");
        let open = open_file(&s.root, "Assets/Player.cs").unwrap();
        fs::write(&file, "edited in Unity").unwrap();
        assert_eq!(apply(&s.root, &s.backups, &open.path, "fix", &open.sha256).unwrap_err(), CHANGED);
        assert_eq!(fs::read(&file).unwrap(), b"edited in Unity");
        assert!(changes(&s.root, &s.backups).is_empty());

        let open = open_file(&s.root, "Assets/Player.cs").unwrap();
        let change = apply(&s.root, &s.backups, &open.path, "fix", &open.sha256).unwrap();
        fs::write(&file, "newer").unwrap();
        assert!(undo(&s.root, &s.backups, &change.id).unwrap_err().contains("newer work"));
        assert_eq!(fs::read(&file).unwrap(), b"newer");
    }

    #[test]
    fn a_damaged_or_missing_backup_changes_nothing() {
        let s = setup();
        let file = s.root.join("Assets/Player.cs");
        let open = open_file(&s.root, "Assets/Player.cs").unwrap();
        let change = apply(&s.root, &s.backups, &open.path, "fix", &open.sha256).unwrap();
        fs::write(s.backups.join(&change.id).join("original"), "broken").unwrap();
        assert!(undo(&s.root, &s.backups, &change.id).unwrap_err().contains("damaged"));
        assert!(undo(&s.root, &s.backups, "../../Game").is_err());
        assert_eq!(fs::read(&file).unwrap(), b"fix");
        // A file where the backup folder should be makes the backup fail.
        fs::write(s.root.join("blocked"), "").unwrap();
        let open = open_file(&s.root, "Assets/Player.cs").unwrap();
        assert!(apply(&s.root, &s.root.join("blocked"), &open.path, "again", &open.sha256).unwrap_err().contains("backup"));
        assert_eq!(fs::read(&file).unwrap(), b"fix");
    }

    #[test]
    fn refuses_large_binary_and_read_only_files() {
        let s = setup();
        fs::write(s.root.join("Assets/Big.cs"), vec![b'a'; MAX_FILE as usize + 1]).unwrap();
        fs::write(s.root.join("Assets/Old.cs"), [0xff, 0xfe, 0x41, 0x00]).unwrap();
        assert!(open_file(&s.root, "Assets/Big.cs").is_err());
        assert!(open_file(&s.root, "Assets/Old.cs").is_err());
        let file = s.root.join("Assets/Player.cs");
        let open = open_file(&s.root, "Assets/Player.cs").unwrap();
        let normal = fs::metadata(&file).unwrap().permissions();
        let mut locked = normal.clone();
        locked.set_readonly(true);
        fs::set_permissions(&file, locked).unwrap();
        assert!(apply(&s.root, &s.backups, &open.path, "fix", &open.sha256).unwrap_err().contains("read-only"));
        fs::set_permissions(&file, normal).unwrap();
        assert!(changes(&s.root, &s.backups).is_empty());
    }

    #[test]
    fn finds_the_file_an_error_names() {
        let s = setup();
        fs::write(s.root.join("Assets/Scripts/Enemy.cs"), "enemy").unwrap();
        let full = shown(&s.root.join("Assets/Player.cs"));
        for name in ["Assets/Player.cs", "res://Assets/Player.cs", "Player.cs", &full, "D:/Other/Player.cs"] {
            assert_eq!(find(&s.root, name), ["Assets/Player.cs"], "{name}");
        }
        assert_eq!(find(&s.root, "enemy.cs"), ["Assets/Scripts/Enemy.cs"]);
        assert!(find(&s.root, "Cache.cs").is_empty());
        assert!(find(&s.root, "").is_empty());
    }

    #[test]
    fn refuses_folders_that_hold_more_than_a_project() {
        let s = setup();
        let private = [s.outside.clone()];
        assert!(check_root(&s.root, &private).is_ok());
        assert!(check_root(&s.outside, &private).is_err());
        assert!(check_root(s.outside.parent().unwrap(), &private).is_err());
        assert!(check_root(s.root.ancestors().last().unwrap(), &[]).is_err());
        assert!(check_root(&s.root.join("Assets/Player.cs"), &private).is_err());
    }
}
