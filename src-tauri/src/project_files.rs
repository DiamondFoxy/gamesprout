//! Lets the assistant change code in one project folder that the user picks.
//!
//! The folder is chosen in a system dialog opened here, so the web view cannot
//! name one itself. Every path is checked again on each call. A copy of the
//! original is saved and read back before a file is replaced. Several files
//! change together or not at all, and one undo brings all of them back.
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
const MAX_FILES: usize = 5;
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
/// One new version from the editor, with the checksum of the opened file.
#[derive(Deserialize)]
pub struct Edit {
    path: String,
    text: String,
    expected: String,
}
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Version {
    path: String,
    before: String,
    after: String,
}
#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Change {
    id: String,
    root: String,
    /// Milliseconds since 1970.
    time: u64,
    /// The first file. Records from before several files were possible have
    /// only this one.
    #[serde(flatten)]
    first: Version,
    #[serde(default)]
    more: Vec<Version>,
    undone: bool,
}
impl Change {
    fn versions(&self) -> impl Iterator<Item = &Version> {
        std::iter::once(&self.first).chain(&self.more)
    }
}
/// The backup of each file in a change, in the same order as its versions.
fn copy_name(index: usize) -> String {
    if index == 0 { "original".into() } else { format!("original-{index}") }
}

fn hash(bytes: &[u8]) -> String {
    Sha256::digest(bytes).iter().map(|byte| format!("{byte:02x}")).collect()
}

/// Windows adds `\\?\` to full paths. People do not need to see it.
pub fn shown(path: &Path) -> String {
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
pub fn inside(root: &Path, relative: &str) -> Result<PathBuf, String> {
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

/// A new version that waits next to its file.
struct Ready {
    file: PathBuf,
    draft: tempfile::NamedTempFile,
    old: Vec<u8>,
}
fn prepare(file: &Path, new: &[u8], old: Vec<u8>) -> Result<Ready, String> {
    const FAILED: &str = "The file could not be saved. It was not changed.";
    let permissions = fs::metadata(file).map_err(|_| FAILED)?.permissions();
    if permissions.readonly() {
        return Err("This file is read-only. Make it writable in your editor first.".into());
    }
    let mut draft = tempfile::NamedTempFile::new_in(file.parent().ok_or(FAILED)?).map_err(|_| FAILED)?;
    draft.write_all(new).and_then(|()| draft.as_file().sync_all()).map_err(|_| FAILED)?;
    #[cfg(unix)]
    fs::set_permissions(draft.path(), permissions).map_err(|_| FAILED)?;
    Ok(Ready { file: file.to_owned(), draft, old })
}

const HALF_DONE: &str = "Some files were changed and could not be put back. Close other programs that use them, then select Undo under Changes made here.";

/// Puts all new versions in place. Every draft is complete before the first
/// swap, so a crash never leaves half a file. When one swap fails, the files
/// that were already swapped get their old text back.
fn swap_all(ready: Vec<Ready>) -> Result<(), String> {
    let mut done: Vec<(PathBuf, Vec<u8>)> = Vec::new();
    for Ready { file, draft, old } in ready {
        if draft.persist(&file).is_err() {
            let restored = done.into_iter().rev().map(|(file, old)| {
                prepare(&file, &old, Vec::new()).is_ok_and(|back| back.draft.persist(&back.file).is_ok())
            });
            // Every file is tried, also after one fails.
            return Err(if restored.fold(true, |all, one| all && one) {
                "The file could not be saved. It was not changed."
            } else {
                HALF_DONE
            }.into());
        }
        done.push((file, old));
    }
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

fn apply(root: &Path, backups: &Path, edits: &[Edit]) -> Result<Change, String> {
    const NO_BACKUP: &str = "A backup could not be made, so the file was not changed.";
    if edits.is_empty() || edits.len() > MAX_FILES {
        return Err("Change between 1 and 5 files at a time.".into());
    }
    let mut files: Vec<(PathBuf, Vec<u8>)> = Vec::new();
    let mut versions = Vec::new();
    for Edit { path, text, expected } in edits {
        let file = inside(root, path)?;
        // Compared after links are followed, so two names cannot mean one file.
        if files.iter().any(|(other, _)| *other == file) {
            return Err("The same file was sent twice. Nothing was changed.".into());
        }
        if text.len() as u64 > MAX_FILE {
            return Err("The new version is larger than 1 MB.".into());
        }
        let original = read_bytes(&file)?;
        let before = hash(&original);
        if before != *expected {
            return Err(CHANGED.into());
        }
        let after = hash(text.as_bytes());
        if after == before {
            return Err("Nothing changed.".into());
        }
        versions.push(Version { path: path.replace('\\', "/"), before, after });
        files.push((file, original));
    }
    let first = versions.remove(0);
    let change = Change {
        id: uuid::Uuid::new_v4().to_string(),
        root: shown(root),
        time: SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |time| time.as_millis() as u64),
        first,
        more: versions,
        undone: false,
    };
    let folder = backups.join(&change.id);
    fs::create_dir_all(&folder).map_err(|_| NO_BACKUP)?;
    let work = || {
        for (index, ((_, original), version)) in files.iter().zip(change.versions()).enumerate() {
            let copy = folder.join(copy_name(index));
            if fs::write(&copy, original).is_err() || !fs::read(&copy).is_ok_and(|bytes| hash(&bytes) == version.before) {
                return Err(NO_BACKUP.to_owned());
            }
        }
        save_record(backups, &change).map_err(|_| NO_BACKUP)?;
        let ready = files.iter().zip(edits)
            .map(|((file, old), edit)| prepare(file, edit.text.as_bytes(), old.clone()))
            .collect::<Result<Vec<_>, _>>()?;
        // The files are read again last, in case the editor saved one meanwhile.
        for ((file, _), version) in files.iter().zip(change.versions()) {
            if hash(&read_bytes(file)?) != version.before {
                return Err(CHANGED.into());
            }
        }
        swap_all(ready)
    };
    if let Err(error) = work() {
        // Undo still needs the copies when a file could not be put back.
        if error != HALF_DONE {
            let _ = fs::remove_dir_all(&folder);
        }
        return Err(error);
    }
    Ok(change)
}

fn record(backups: &Path, id: &str) -> Option<Change> {
    let id = uuid::Uuid::parse_str(id).ok()?.to_string();
    serde_json::from_slice(&read_patiently(&backups.join(id).join("change.json"))?).ok()
}
/// Virus scanners can hold a new file for a moment. Without waiting, the change
/// would be missing in the list, and nobody could undo it.
fn read_patiently(file: &Path) -> Option<Vec<u8>> {
    for _ in 0..20 {
        match fs::read(file) {
            Ok(bytes) => return Some(bytes),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => return None,
            Err(_) => std::thread::sleep(std::time::Duration::from_millis(50)),
        }
    }
    None
}

fn undo(root: &Path, backups: &Path, id: &str) -> Result<Change, String> {
    let mut change = record(backups, id).ok_or("The backup for this change was not found.")?;
    if change.root != shown(root) {
        return Err("Choose the project folder this change belongs to first.".into());
    }
    if change.undone {
        return Err("This change was already undone.".into());
    }
    let mut ready = Vec::new();
    for (index, version) in change.versions().enumerate() {
        let file = inside(root, &version.path)?;
        let current = read_bytes(&file)?;
        let now = hash(&current);
        // After a crash between two swaps, some files are already the old ones.
        if now == version.before {
            continue;
        }
        if now != version.after {
            return Err("This file changed after the fix, so undo would remove newer work. Nothing was changed.".into());
        }
        let original = fs::read(backups.join(&change.id).join(copy_name(index))).map_err(|_| "The backup could not be read.")?;
        if hash(&original) != version.before {
            return Err("The backup is damaged, so it was not used. Nothing was changed.".into());
        }
        ready.push(prepare(&file, &original, current)?);
    }
    swap_all(ready)?;
    change.undone = true;
    // The files are already restored. A second undo would change nothing.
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
    walk(root, 10, |file| file.rsplit('/').next().is_some_and(|end| end.to_lowercase() == name))
}

/// Code files in the project that fit, sorted by path.
fn walk(root: &Path, most: usize, fits: impl Fn(&str) -> bool) -> Vec<String> {
    let mut found = Vec::new();
    let mut folders = vec![(root.to_owned(), 0)];
    let mut seen = 0;
    while let Some((folder, depth)) = folders.pop() {
        for entry in fs::read_dir(folder).into_iter().flatten().flatten() {
            seen += 1;
            if seen > 50_000 || found.len() == most {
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
            } else if kind.is_file() && is_code(&path) {
                let relative = relative.to_string_lossy().replace('\\', "/");
                if fits(&relative) {
                    found.push(relative);
                }
            }
        }
    }
    found.sort();
    found
}

pub fn picked(project: &State<'_, Project>) -> Result<PathBuf, String> {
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
pub async fn blocking<T: Send + 'static>(work: impl FnOnce() -> Result<T, String> + Send + 'static) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(work).await.map_err(|_| "The file task stopped early.".to_owned())?
}

/// A file for a new project. The app makes them; the learner picks the place.
#[derive(Deserialize)]
pub struct NewFile {
    path: String,
    text: String,
}
/// Settings that VS Code reads. A file with tasks could start programs, so it
/// is not in the list.
const EDITOR: &[&str] = &[".vscode/settings.json", ".vscode/extensions.json", ".vscode/launch.json"];
const OTHER: &[&str] = &["html", "css", "md", "csproj", "godot", "tscn"];

fn new_file_allowed(path: &str) -> bool {
    let parts = Path::new(path);
    EDITOR.contains(&path)
        || (!path.contains('\\') && allowed_parts(parts) && parts.components().count() <= 4
            && (is_code(parts) || parts.extension().and_then(|end| end.to_str()).is_some_and(|end| OTHER.contains(&end))))
}
fn check_name(name: &str) -> Result<&str, String> {
    const BAD: &str = "Use 1 to 60 letters, numbers, spaces, - or _ for the name.";
    let name = name.trim();
    let reserved = matches!(name.to_ascii_lowercase().as_str(), "con" | "prn" | "aux" | "nul")
        || (name.len() == 4 && ["com", "lpt"].iter().any(|start| name.to_ascii_lowercase().starts_with(start))
            && name.ends_with(|last: char| last.is_ascii_digit()));
    let fits = (1..=60).contains(&name.chars().count())
        && name.chars().all(|letter| letter.is_alphanumeric() || " -_".contains(letter));
    if fits && !reserved { Ok(name) } else { Err(BAD.into()) }
}
/// Makes a new folder with these files. It never writes into an existing one.
fn create(parent: &Path, name: &str, files: &[NewFile]) -> Result<PathBuf, String> {
    const FAILED: &str = "The project could not be created here. Choose another folder.";
    let name = check_name(name)?;
    let mut seen = std::collections::HashSet::new();
    if files.is_empty() || files.len() > 12
        || files.iter().any(|file| file.text.len() > 200_000 || !new_file_allowed(&file.path) || !seen.insert(file.path.to_lowercase())) {
        return Err("This project has a file that is not allowed.".into());
    }
    let root = parent.canonicalize().map_err(|_| FAILED)?.join(name);
    if root.exists() {
        return Err("A folder with this name is already there. Choose another name.".into());
    }
    fs::create_dir(&root).map_err(|_| FAILED)?;
    let written = files.iter().try_for_each(|file| {
        let path = root.join(&file.path);
        fs::create_dir_all(path.parent().unwrap_or(&root))?;
        fs::OpenOptions::new().write(true).create_new(true).open(path)?.write_all(file.text.as_bytes())
    });
    if written.is_err() {
        // Only holds what was written just now.
        let _ = fs::remove_dir_all(&root);
        return Err(FAILED.into());
    }
    Ok(root)
}

fn ask_for_folder(app: &AppHandle, title: &str, test: &str) -> Option<PathBuf> {
    // Lets the test script pick a folder. Released versions leave this out.
    #[cfg(debug_assertions)]
    if let Some(path) = std::env::var_os(test) {
        return Some(path.into());
    }
    #[cfg(not(debug_assertions))]
    let _ = test;
    use tauri_plugin_dialog::DialogExt;
    let mut dialog = app.dialog().file().set_title(title);
    if let Some(window) = app.get_webview_window("main") {
        dialog = dialog.set_parent(&window);
    }
    dialog.blocking_pick_folder()?.into_path().ok()
}

/// Remembers the project folder after checking it.
fn choose(app: &AppHandle, path: &Path) -> Result<Folder, String> {
    let paths = app.path();
    let private: Vec<PathBuf> = [paths.home_dir(), paths.app_data_dir(), paths.app_local_data_dir(), paths.document_dir(), paths.desktop_dir()]
        .into_iter().flatten().collect();
    let root = check_root(path, &private)?;
    let answer = folder(&root);
    *app.state::<Project>().0.lock().unwrap_or_else(|error| error.into_inner()) = Some(root);
    Ok(answer)
}

#[tauri::command]
pub async fn project_pick(app: AppHandle) -> Result<Option<Folder>, String> {
    blocking(move || {
        let Some(path) = ask_for_folder(&app, "Choose your game project folder", "GAMESPROUT_TEST_PROJECT") else { return Ok(None) };
        choose(&app, &path).map(Some)
    }).await
}
/// Makes a new project in a folder that the learner picks, and chooses it.
#[tauri::command]
pub async fn project_create(app: AppHandle, name: String, files: Vec<NewFile>) -> Result<Option<Folder>, String> {
    blocking(move || {
        check_name(&name)?;
        let Some(parent) = ask_for_folder(&app, "Choose where to put the new project", "GAMESPROUT_TEST_PARENT") else { return Ok(None) };
        let root = create(&parent, &name, &files)?;
        choose(&app, &root).map(Some)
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
/// The code files to choose from when an error involves another script.
#[tauri::command]
pub async fn project_list(project: State<'_, Project>) -> Result<Vec<String>, String> {
    let root = picked(&project)?;
    blocking(move || Ok(walk(&root, 2_000, |_| true))).await
}
#[tauri::command]
pub async fn project_open(project: State<'_, Project>, path: String) -> Result<OpenFile, String> {
    let root = picked(&project)?;
    blocking(move || open_file(&root, &path)).await
}
#[tauri::command]
pub async fn project_apply(app: AppHandle, project: State<'_, Project>, edits: Vec<Edit>) -> Result<Change, String> {
    let (root, backups) = (picked(&project)?, backups(&app)?);
    blocking(move || apply(&root, &backups, &edits)).await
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

    fn edit(path: &str, text: &str, expected: &str) -> Edit {
        Edit { path: path.into(), text: text.into(), expected: expected.into() }
    }
    /// Most tests change one file.
    fn apply(root: &Path, backups: &Path, path: &str, text: &str, expected: &str) -> Result<Change, String> {
        super::apply(root, backups, &[edit(path, text, expected)])
    }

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

    #[cfg(windows)]
    #[test]
    fn lists_a_change_whose_record_is_held_for_a_moment() {
        use std::os::windows::fs::OpenOptionsExt;
        let s = setup();
        let change = apply(&s.root, &s.backups, "Assets/Player.cs", "new", &hash(b"one\r\ntwo\r\n")).unwrap();
        let record = s.backups.join(&change.id).join("change.json");
        let held = fs::OpenOptions::new().read(true).share_mode(0).open(&record).unwrap();
        assert!(fs::read(&record).is_err());
        let release = std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_millis(200));
            drop(held);
        });
        assert_eq!(changes(&s.root, &s.backups).len(), 1);
        release.join().unwrap();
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
        assert_eq!(walk(&s.root, 2_000, |_| true), ["Assets/Player.cs"]);
    }

    fn new(path: &str) -> NewFile {
        NewFile { path: path.into(), text: "text".into() }
    }
    #[test]
    fn makes_a_new_project_and_leaves_existing_folders_alone() {
        let s = setup();
        let files = [new("main.py"), new("src/player.gd"), new("README.md"), new(".vscode/launch.json")];
        let root = create(&s.root, " My Game 2 ", &files).unwrap();
        assert_eq!(root, s.root.join("My Game 2"));
        assert_eq!(fs::read(root.join("src/player.gd")).unwrap(), b"text");
        assert!(root.join(".vscode/launch.json").is_file());
        assert!(create(&s.root, "My Game 2", &files).unwrap_err().contains("already there"));
        assert!(create(&s.root, "Assets", &files).is_err());
        assert_eq!(fs::read(s.root.join("Assets/Player.cs")).unwrap(), b"one\r\ntwo\r\n");
    }
    #[test]
    fn a_new_project_only_gets_harmless_names_and_files() {
        let s = setup();
        for name in ["", " ", "..", "../Out", "a/b", r"a\b", "C:", ".hidden", "nul", "COM1", "a.b", "a:b", &"x".repeat(61)] {
            assert!(create(&s.root, name, &[new("main.py")]).is_err(), "{name} was allowed");
        }
        for path in ["", "../a.py", "/a.py", "C:/a.py", r"..\a.py", "run.bat", "a.exe", ".vscode/tasks.json", ".git/hook.py", "a.py:x.py", "bin/a.cs", "a/b/c/d/e.py", "package.json"] {
            assert!(create(&s.root, "New", &[new(path)]).is_err(), "{path} was allowed");
            assert!(!s.root.join("New").exists());
        }
        assert!(create(&s.root, "New", &[new("a.py"), new("A.py")]).is_err());
        assert!(create(&s.root, "New", &[]).is_err());
        assert!(!s.outside.join("a.py").exists());
        assert!(create(&s.root, "لعبتي", &[new("main.py")]).is_ok());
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

    /// Two scripts, opened and with a new version each.
    fn pair(s: &Setup) -> (PathBuf, PathBuf, Vec<Edit>) {
        fs::write(s.root.join("Assets/Enemy.cs"), "enemy").unwrap();
        let edits = vec![
            edit("Assets/Player.cs", "new player", &hash(b"one\r\ntwo\r\n")),
            edit("Assets/Enemy.cs", "new enemy", &hash(b"enemy")),
        ];
        (s.root.join("Assets/Player.cs"), s.root.join("Assets/Enemy.cs"), edits)
    }
    #[test]
    fn several_files_change_and_come_back_together() {
        let s = setup();
        let (player, enemy, edits) = pair(&s);
        let change = super::apply(&s.root, &s.backups, &edits).unwrap();
        assert_eq!((fs::read(&player).unwrap(), fs::read(&enemy).unwrap()), (b"new player".to_vec(), b"new enemy".to_vec()));
        assert_eq!(changes(&s.root, &s.backups)[0].more[0].path, "Assets/Enemy.cs");
        // Newer work in one file keeps both as they are.
        fs::write(&enemy, "newer").unwrap();
        assert!(undo(&s.root, &s.backups, &change.id).unwrap_err().contains("newer work"));
        assert_eq!((fs::read(&player).unwrap(), fs::read(&enemy).unwrap()), (b"new player".to_vec(), b"newer".to_vec()));
        fs::write(&enemy, "new enemy").unwrap();
        // A damaged copy of one file also stops both.
        let copy = s.backups.join(&change.id).join("original-1");
        fs::write(&copy, "broken").unwrap();
        assert!(undo(&s.root, &s.backups, &change.id).unwrap_err().contains("damaged"));
        assert_eq!(fs::read(&player).unwrap(), b"new player");
        fs::write(&copy, "enemy").unwrap();
        // As after a crash between two swaps: one file is already the old one.
        fs::write(&player, "one\r\ntwo\r\n").unwrap();
        assert!(undo(&s.root, &s.backups, &change.id).unwrap().undone);
        assert_eq!((fs::read(&player).unwrap(), fs::read(&enemy).unwrap()), (b"one\r\ntwo\r\n".to_vec(), b"enemy".to_vec()));
        assert_eq!(fs::read_dir(s.root.join("Assets")).unwrap().count(), 4);
    }

    #[test]
    fn writes_all_files_or_none() {
        let s = setup();
        let (player, enemy, edits) = pair(&s);
        let same = || {
            assert_eq!(fs::read(&player).unwrap(), b"one\r\ntwo\r\n");
            assert!(changes(&s.root, &s.backups).is_empty());
            assert_eq!(fs::read_dir(s.root.join("Assets")).unwrap().count(), 4);
        };
        let with = |path: &str, text: &str, expected: &str| {
            let list = [edit(&edits[0].path, &edits[0].text, &edits[0].expected), edit(path, text, expected)];
            super::apply(&s.root, &s.backups, &list).unwrap_err()
        };
        assert_eq!(with("Assets/Enemy.cs", "x", &hash(b"older")), CHANGED);
        assert!(with("Assets/Enemy.cs", "enemy", &hash(b"enemy")).contains("Nothing changed"));
        assert!(with("../Secret/Private.cs", "x", &hash(b"private")).contains("inside"));
        assert!(with("Assets/Player.cs", "x", &edits[0].expected).contains("twice"));
        same();
        assert!(super::apply(&s.root, &s.backups, &[]).is_err());
        let six: Vec<Edit> = (0..6).map(|n| edit(&format!("Assets/{n}.cs"), "x", "")).collect();
        assert!(super::apply(&s.root, &s.backups, &six).unwrap_err().contains("between 1 and 5"));
        let normal = fs::metadata(&enemy).unwrap().permissions();
        let mut locked = normal.clone();
        locked.set_readonly(true);
        fs::set_permissions(&enemy, locked).unwrap();
        assert!(super::apply(&s.root, &s.backups, &edits).unwrap_err().contains("read-only"));
        fs::set_permissions(&enemy, normal).unwrap();
        same();
        // Another program lets this file be read, but not replaced.
        #[cfg(windows)]
        {
            use std::os::windows::fs::OpenOptionsExt;
            let held = fs::OpenOptions::new().read(true).share_mode(1).open(&enemy).unwrap();
            assert!(super::apply(&s.root, &s.backups, &edits).unwrap_err().contains("not changed"));
            same();
            drop(held);
            let change = super::apply(&s.root, &s.backups, &edits).unwrap();
            let held = fs::OpenOptions::new().read(true).share_mode(1).open(&enemy).unwrap();
            assert!(undo(&s.root, &s.backups, &change.id).is_err());
            assert_eq!(fs::read(&player).unwrap(), b"new player");
            drop(held);
            assert!(undo(&s.root, &s.backups, &change.id).is_ok());
        }
    }

    #[test]
    fn undoes_changes_saved_by_older_versions() {
        let s = setup();
        let id = uuid::Uuid::new_v4().to_string();
        let folder = s.backups.join(&id);
        fs::create_dir_all(&folder).unwrap();
        fs::write(folder.join("original"), "old").unwrap();
        fs::write(folder.join("change.json"), serde_json::json!({
            "id": id, "root": shown(&s.root), "path": "Assets/Player.cs", "time": 1,
            "before": hash(b"old"), "after": hash(b"one\r\ntwo\r\n"), "undone": false,
        }).to_string()).unwrap();
        assert_eq!(changes(&s.root, &s.backups)[0].first.path, "Assets/Player.cs");
        assert!(undo(&s.root, &s.backups, &id).unwrap().undone);
        assert_eq!(fs::read(s.root.join("Assets/Player.cs")).unwrap(), b"old");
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
