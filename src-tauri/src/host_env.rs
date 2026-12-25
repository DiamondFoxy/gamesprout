//! An AppImage points library, Python and GTK settings at its own files, which
//! is right for the app but can break other programs. Everything the app starts
//! gets the settings of the desktop instead.
use std::ffi::OsString;
use std::process::Command;

/// Settings that only mean something inside the AppImage.
const OWN: &[&str] = &["APPDIR", "APPIMAGE", "APPIMAGE_GTK_THEME", "ARGV0", "GTK_THEME", "OWD"];

/// Lists the settings to change: a new value, or `None` to remove one.
fn changes(all: &[(String, String)]) -> Vec<(String, Option<String>)> {
    let Some(own) = all.iter().find(|(name, _)| name == "APPDIR").map(|(_, value)| value.trim_end_matches('/'))
        .filter(|path| path.len() > 1 && path.starts_with('/')) else { return Vec::new() };
    let inside = |entry: &str| entry.strip_prefix(own).is_some_and(|rest| rest.is_empty() || rest.starts_with('/'));
    all.iter().filter_map(|(name, value)| {
        if OWN.contains(&name.as_str()) { return Some((name.clone(), None)); }
        if !value.split(':').any(inside) { return None; }
        let kept: Vec<&str> = value.split(':').filter(|entry| !entry.is_empty() && !inside(entry)).collect();
        Some((name.clone(), (!kept.is_empty()).then(|| kept.join(":"))))
    }).collect()
}

/// Does nothing unless the app runs from an AppImage.
pub fn apply(command: &mut Command) -> &mut Command {
    let text = |value: OsString| value.into_string().ok();
    let all: Vec<(String, String)> = std::env::vars_os()
        .filter_map(|(name, value)| Some((text(name)?, text(value)?))).collect();
    let changes = changes(&all);
    // The app itself works in a temporary folder that has to go when it closes.
    if !changes.is_empty() && command.get_current_dir().is_none() {
        if let Some(home) = std::env::var_os("HOME") { command.current_dir(home); }
    }
    for (name, value) in changes {
        match value {
            Some(value) => command.env(name, value),
            None => command.env_remove(name),
        };
    }
    command
}

/// Opens a web page or mail address from an AppImage. Returns false when the
/// app should open it in the usual way.
#[tauri::command]
pub fn open_link(url: String) -> bool {
    if std::env::var_os("APPDIR").is_none() || !(url.starts_with("https://") || url.starts_with("mailto:")) { return false; }
    let mut command = Command::new("xdg-open");
    let Ok(mut child) = apply(command.arg(url)).spawn() else { return false };
    std::thread::spawn(move || { let _ = child.wait(); });
    true
}

#[cfg(test)]
mod tests {
    use super::*;
    fn run(list: &[(&str, &str)]) -> Vec<(String, Option<String>)> {
        changes(&list.iter().map(|(name, value)| (name.to_string(), value.to_string())).collect::<Vec<_>>())
    }
    #[test]
    fn other_programs_do_not_get_the_appimage_settings() {
        let found = run(&[
            ("APPDIR", "/tmp/.mount_app"),
            ("LD_LIBRARY_PATH", "/tmp/.mount_app/usr/lib/:/tmp/.mount_app/lib64/:"),
            ("PATH", "/tmp/.mount_app/usr/bin/:/usr/bin:/home/me/bin"),
            ("PYTHONHOME", "/tmp/.mount_app/usr/"),
            ("HOME", "/home/me"),
            ("OTHER", "/tmp/.mount_app2/usr"),
        ]);
        assert_eq!(found, vec![
            ("APPDIR".into(), None),
            ("LD_LIBRARY_PATH".into(), None),
            ("PATH".into(), Some("/usr/bin:/home/me/bin".into())),
            ("PYTHONHOME".into(), None),
        ]);
    }
    #[test]
    fn nothing_changes_outside_an_appimage() {
        assert!(run(&[("LD_LIBRARY_PATH", "/opt/lib"), ("GTK_THEME", "Adwaita")]).is_empty());
        assert!(run(&[("APPDIR", "/"), ("PATH", "/usr/bin")]).is_empty());
    }
}
