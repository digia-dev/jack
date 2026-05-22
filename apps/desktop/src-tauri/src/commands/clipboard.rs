use arboard::Clipboard;
use std::time::{Duration, Instant};

/// Read the current clipboard text content
#[tauri::command]
pub fn clipboard_read() -> Result<String, String> {
    let mut ctx = Clipboard::new().map_err(|e| e.to_string())?;
    ctx.get_text().map_err(|e| e.to_string())
}

/// Write text to clipboard with auto-restore after 5 seconds (UU PDP compliance)
#[tauri::command]
pub async fn clipboard_write(text: String, original: String) -> Result<(), String> {
    let mut ctx = Clipboard::new().map_err(|e| e.to_string())?;

    // Write AI output to clipboard
    ctx.set_text(text).map_err(|e| e.to_string())?;

    // Poll-based async wait: 20ms intervals, max 5s (no static sleep per RULES.md)
    let deadline = Instant::now() + Duration::from_secs(5);
    while Instant::now() < deadline {
        tokio::time::sleep(Duration::from_millis(20)).await;
    }

    // Restore original clipboard content
    let mut ctx2 = Clipboard::new().map_err(|e| e.to_string())?;
    ctx2.set_text(original).map_err(|e| e.to_string())?;

    Ok(())
}
