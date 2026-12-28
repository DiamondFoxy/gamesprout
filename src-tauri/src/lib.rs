mod device_state;
#[cfg(any(target_os = "linux", test))]
pub mod linux_startup;
#[cfg(desktop)]
mod ai;
#[cfg(desktop)]
mod engines;
#[cfg(desktop)]
mod host_env;
#[cfg(desktop)]
mod project_files;
#[cfg(desktop)]
mod software;
#[cfg(desktop)]
mod vscode;
mod local_accounts;
mod media;
mod local_sessions;
mod local_support;
mod ai_chats;
mod ai_usage;
mod local_content;
mod local_export;
mod update_download;
#[cfg(desktop)]
mod oauth_loopback;

#[cfg(desktop)]
fn has_updater_config(config: &tauri::Config) -> bool {
    config
        .plugins
        .0
        .get("updater")
        .is_some_and(|value| !value.is_null())
}

#[cfg(desktop)]
#[tauri::command]
fn updater_configured(app: tauri::AppHandle) -> bool {
    // The update feed has no RPM, so an RPM install would be offered the
    // AppImage. It uses the checked download in update_download.rs instead.
    has_updater_config(app.config()) && update_download::release_download_kind() != Some("rpm")
}

#[cfg(desktop)]
#[tauri::command]
fn restart_after_update(app: tauri::AppHandle) {
    app.restart();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut context = tauri::generate_context!();
    media::add(&mut context);
    let app = tauri::Builder::default().manage(local_accounts::LocalSession::default());
    #[cfg(desktop)]
    let app = app.plugin(tauri_plugin_single_instance::init(
        |handle, _arguments, _working_directory| {
            use tauri::Manager;
            // A second launch (app menu, dock) brings the running window back,
            // even when it is minimized or hidden, instead of doing nothing.
            if let Some(window) = handle.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
            #[cfg(target_os = "linux")]
            linux_startup::log("another launch raised the open window");
        },
    ));
    let app = app
        .plugin(
            tauri::plugin::Builder::<tauri::Wry, ()>::new("offline-webview")
                .js_init_script(include_str!("offline_webview.js"))
                .build(),
        )
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_deep_link::init());

    #[cfg(desktop)]
    let app = {
        let app = app
            .plugin(tauri_plugin_autostart::Builder::new().build())
            .manage(ai::Ai::default())
            .manage(project_files::Project::default())
            .manage(engines::bridge::Bridge::start());
        let app = if has_updater_config(context.config()) {
            app.plugin(tauri_plugin_updater::Builder::new().build())
        } else {
            app
        };
        app.invoke_handler(tauri::generate_handler![
            ai::ai_status,
            ai::ai_download,
            ai::ai_cancel_download,
            ai::ai_start,
            ai::ai_stop,
            ai::ai_cancel,
            ai::ai_chat,
            ai::ai_remove,
            ai_chats::ai_chats,
            ai_usage::ai_usage,
            project_files::project_pick,
            project_files::project_current,
            project_files::project_forget,
            project_files::project_find,
            project_files::project_list,
            project_files::project_open,
            project_files::project_apply,
            project_files::project_undo,
            project_files::project_changes,
            project_files::project_create,
            vscode::vscode_found,
            vscode::vscode_open,
            host_env::open_link,
            software::detect_software,
            software::open_software,
            engines::detect_engines,
            engines::validate_engine,
            engines::launch_project,
            engines::install_helper,
            engines::lab::send_lab_script,
            engines::bridge::engine_bridge_publish,
            engines::bridge::engine_bridge_status,
            updater_configured,
            restart_after_update,
            update_download::release_download_kind,
            update_download::fetch_release_metadata,
            update_download::download_verified_release,
            local_accounts::local_account,
            oauth_loopback::oauth_loopback,
            local_support::local_support,
            local_content::local_content,
            device_state::local_backup,
            local_export::save_local_export,
            local_export::save_diagram,
            device_state::local_profile_snapshot,
            device_state::local_state_batch,
            device_state::local_state_read,
            device_state::local_state_write,
        ])
    };
    #[cfg(mobile)]
    let app = app
        .plugin(tauri_plugin_mobile_billing::init())
        .invoke_handler(tauri::generate_handler![
            device_state::local_profile_snapshot,
            device_state::local_state_batch,
            device_state::local_state_read,
            device_state::local_state_write,
            local_accounts::local_account,
            ai_chats::ai_chats,
            ai_usage::ai_usage,
            local_support::local_support,
            local_content::local_content,
            device_state::local_backup,
            local_export::save_local_export,
            local_export::save_diagram,
            update_download::release_download_kind,
            update_download::fetch_release_metadata,
            update_download::download_verified_release
        ]);

    #[cfg(target_os = "linux")]
    let app = app.setup(|_| {
        linux_startup::log("window created");
        Ok(())
    });
    app.build(context)
        .expect("failed to start application")
        .run(|_handle, _event| {
            // The AI runs in its own process, so close it with the app.
            #[cfg(desktop)]
            if let tauri::RunEvent::Exit = _event {
                use tauri::Manager;
                _handle.state::<ai::Ai>().stop();
            }
        });
}
