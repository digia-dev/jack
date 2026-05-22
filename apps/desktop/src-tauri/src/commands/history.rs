use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct HistoryEntry {
    pub id: String,
    pub skill_name: String,
    pub input_preview: String,
    pub output_preview: String,
    pub created_at: String,
}

/// Get the last N history entries from local SQLite
#[tauri::command]
pub async fn history_list(limit: Option<i64>) -> Result<Vec<HistoryEntry>, String> {
    // Placeholder — SQLx pool will be injected via Tauri State in Phase 7
    let _ = limit;
    Ok(vec![])
}

/// Full-text search through history using SQLite FTS5
#[tauri::command]
pub async fn history_search(query: String) -> Result<Vec<HistoryEntry>, String> {
    let _ = query;
    Ok(vec![])
}
