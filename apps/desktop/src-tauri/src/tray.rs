use tauri::{
    image::Image,
    menu::{Menu, MenuItem, CheckMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, Runtime,
    path::BaseDirectory,
};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

pub struct TrayState {
    pub is_offline: Arc<AtomicBool>,
}

#[derive(Debug, Clone, Copy)]
pub enum IconState {
    Active,
    Loading,
    Warning,
}

pub fn set_tray_icon<R: Runtime>(app: &tauri::AppHandle<R>, state: IconState) {
    if let Some(tray) = app.tray_by_id("main_tray") {
        let file_name = match state {
            IconState::Active => "icons/32x32.png",
            IconState::Loading => "icons/Square30x30Logo.png",
            IconState::Warning => "icons/Square44x44Logo.png",
        };
        if let Ok(path) = app.path().resolve(file_name, BaseDirectory::Resource) {
            if let Ok(image) = Image::from_path(path) {
                let _ = tray.set_icon(Some(image));
            }
        }
    }
}

pub fn setup_tray<R: Runtime>(app: &tauri::AppHandle<R>) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "show", "Tampilkan Dashboard", true, None::<&str>)?;
    let offline = CheckMenuItem::with_id(app, "offline", "Mode Luring (Status)", true, false, None::<&str>)?;
    let quit = MenuItem::with_id(app, "quit", "Keluar", true, None::<&str>)?;
    
    let menu = Menu::with_items(app, &[&show, &offline, &quit])?;

    let is_offline = Arc::new(AtomicBool::new(false));
    app.manage(TrayState {
        is_offline: is_offline.clone(),
    });

    let _ = TrayIconBuilder::with_id("main_tray")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
        })
        .on_menu_event(move |app, event| {
            match event.id.as_ref() {
                "quit" => {
                    app.exit(0);
                }
                "show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                "offline" => {
                    let state = app.state::<TrayState>();
                    let current = state.is_offline.load(Ordering::Relaxed);
                    let new_state = !current;
                    state.is_offline.store(new_state, Ordering::Relaxed);

                    if new_state {
                        set_tray_icon(app, IconState::Warning);
                    } else {
                        set_tray_icon(app, IconState::Active);
                    }
                }
                _ => {}
            }
        })
        .build(app)?;

    Ok(())
}
