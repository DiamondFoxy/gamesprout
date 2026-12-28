//! The videos, pictures and downloads of the lessons are too large to be compiled into the
//! program. They are installed beside it, in the folder `media`. The app asks for them with
//! the same addresses as before: first the program itself is asked, and then this folder.
use std::borrow::Cow;
use std::path::PathBuf;
use std::sync::OnceLock;
use tauri::utils::assets::{AssetKey, AssetsIter, CspHash};
use tauri::{App, AppHandle, Assets, Manager, Runtime};

pub struct WithMedia<R: Runtime> {
    inside: Box<dyn Assets<R>>,
    app: OnceLock<AppHandle<R>>,
}

/// Puts the folder behind the files of the program.
pub fn add<R: Runtime>(context: &mut tauri::Context<R>) {
    struct Nothing;
    impl<R: Runtime> Assets<R> for Nothing {
        fn get(&self, _: &AssetKey) -> Option<Cow<'_, [u8]>> {
            None
        }
        fn iter(&self) -> Box<AssetsIter<'_>> {
            Box::new(std::iter::empty())
        }
        fn csp_hashes(&self, _: &AssetKey) -> Box<dyn Iterator<Item = CspHash<'_>> + '_> {
            Box::new(std::iter::empty())
        }
    }
    let inside = context.set_assets(Box::new(Nothing));
    context.set_assets(Box::new(WithMedia {
        inside,
        app: OnceLock::new(),
    }));
}

/// Only plain names below `learning` are allowed, so nothing else can be read this way.
fn inner_path(key: &str) -> Option<&str> {
    let path = key.trim_start_matches('/');
    let plain = |part: &str| {
        !part.is_empty()
            && !part.starts_with('.')
            && part
                .bytes()
                .all(|letter| letter.is_ascii_alphanumeric() || b"-_.".contains(&letter))
    };
    (path.starts_with("learning/") && path.contains('.') && path.split('/').all(plain))
        .then_some(path)
}

impl<R: Runtime> WithMedia<R> {
    fn read(&self, key: &AssetKey) -> Option<Vec<u8>> {
        let path = inner_path(key.as_ref())?;
        let app = self.app.get()?;
        let folder: PathBuf = app.path().resource_dir().ok()?.join("media");
        #[cfg(not(target_os = "android"))]
        return std::fs::read(folder.join(path)).ok();
        #[cfg(target_os = "android")]
        {
            use tauri_plugin_fs::FsExt;
            // It lies inside of the APK. The plugin puts a copy into the cache, which is
            // not needed any more after reading.
            let bytes = app.fs().read(folder.join(path)).ok();
            if let Ok(cache) = app.path().app_cache_dir() {
                let _ = std::fs::remove_file(cache.join("_assets").join("media").join(path));
            }
            bytes
        }
    }
}

impl<R: Runtime> Assets<R> for WithMedia<R> {
    fn setup(&self, app: &App<R>) {
        let _ = self.app.set(app.handle().clone());
        self.inside.setup(app);
    }
    fn get(&self, key: &AssetKey) -> Option<Cow<'_, [u8]>> {
        self.inside
            .get(key)
            .or_else(|| self.read(key).map(Cow::Owned))
    }
    fn iter(&self) -> Box<AssetsIter<'_>> {
        self.inside.iter()
    }
    fn csp_hashes(&self, html_path: &AssetKey) -> Box<dyn Iterator<Item = CspHash<'_>> + '_> {
        self.inside.csp_hashes(html_path)
    }
}

#[cfg(test)]
mod tests {
    use super::inner_path;

    #[test]
    fn only_lesson_files_can_be_read() {
        for good in [
            "/learning/tasks/puzzle-game-design-1-s1.mp4",
            "learning/files/a.zip",
            "/learning/photo/godot/a_b.c.jpg",
        ] {
            assert_eq!(inner_path(good), Some(good.trim_start_matches('/')));
        }
        for bad in [
            "/index.html",
            "/learning",
            "/learning/../secret.txt",
            "/learning/..",
            "/learning//a.jpg",
            "/learning/.env",
            "/learning/a\\..\\b.jpg",
            "/learning/C:/a.jpg",
            "/other/learning/a.jpg",
        ] {
            assert_eq!(inner_path(bad), None, "{bad}");
        }
    }
}
