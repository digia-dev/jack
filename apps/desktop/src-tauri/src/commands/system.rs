use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct SystemInfo {
    pub os: String,
    pub version: String,
}

/// Get OS information for diagnostics
#[tauri::command]
pub fn system_info() -> SystemInfo {
    SystemInfo {
        os: std::env::consts::OS.to_string(),
        version: std::env::consts::ARCH.to_string(),
    }
}

/// Ping command — health check for IPC layer
#[tauri::command]
pub fn ping() -> &'static str {
    "pong"
}
