mod commands;
mod tray;

use commands::{
    clipboard::{clipboard_read, clipboard_write},
    history::{history_list, history_search},
    system::{ping, system_info},
};
use tauri::{Manager, WindowEvent, Position, PhysicalPosition};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use enigo::{Enigo, Mouse, Settings};

fn get_cursor_position() -> (i32, i32) {
    if let Ok(enigo) = Enigo::new(&Settings::default()) {
        if let Ok(pos) = enigo.location() {
            return pos;
        }
    }
    (100, 100)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        if shortcut.mods == (Modifiers::CONTROL | Modifiers::ALT) && shortcut.key == Code::KeyJ {
                            if let Some(hud) = app.get_webview_window("hud") {
                                let (x, y) = get_cursor_position();
                                // Position window at cursor
                                let _ = hud.set_position(Position::Physical(PhysicalPosition { x, y }));
                                let _ = hud.show();
                                let _ = hud.set_focus();
                            }
                        }
                    }
                })
                .build()
        )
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

            // Register Ctrl+Alt+J shortcut
            let ctrl_alt_j = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::ALT), Code::KeyJ);
            app.global_shortcut().register(ctrl_alt_j)?;

            // Configure startup behavior: launch hidden, appear on tray click
            if let Some(window) = app.get_webview_window("main") {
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
