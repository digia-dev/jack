mod commands;
mod tray;

use commands::{
    clipboard::{clipboard_read, clipboard_write},
    history::{history_list, history_search},
    system::{ping, system_info},
};
use tauri::{Manager, WindowEvent};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        // IPC command handlers
        .invoke_handler(tauri::generate_handler![
            // Clipboard
            clipboard_read,
            clipboard_write,
            // History
            history_list,
            history_search,
            // System
            ping,
            system_info,
        ])
        .setup(|app| {
            // Setup system tray icon
            tray::setup_tray(app.handle())?;

            // Configure startup behavior: launch hidden, appear on tray click
            if let Some(window) = app.get_webview_window("main") {
                // Hide window on close → minimize to tray (startup behavior)
                let win_clone = window.clone();
                window.on_window_event(move |event| {
                    if let WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        let _ = win_clone.hide();
                    }
                });
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
