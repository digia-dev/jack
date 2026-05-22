import { invoke } from "@tauri-apps/api/core";

// ─── Clipboard ────────────────────────────────────────────────────────────────

/** Read current clipboard text */
export const clipboardRead = (): Promise<string> =>
  invoke<string>("clipboard_read");

/**
 * Write AI output to clipboard, then restore original after 5s.
 * Compliant with UU PDP — no persistent storage of sensitive text.
 */
export const clipboardWrite = (text: string, original: string): Promise<void> =>
  invoke<void>("clipboard_write", { text, original });

// ─── History ──────────────────────────────────────────────────────────────────

export interface HistoryEntry {
  id: string;
  skill_name: string;
  input_preview: string;
  output_preview: string;
  created_at: string;
}

export const historyList = (limit?: number): Promise<HistoryEntry[]> =>
  invoke<HistoryEntry[]>("history_list", { limit });

export const historySearch = (query: string): Promise<HistoryEntry[]> =>
  invoke<HistoryEntry[]>("history_search", { query });

// ─── System ───────────────────────────────────────────────────────────────────

export interface SystemInfo {
  os: string;
  version: string;
}

export const systemInfo = (): Promise<SystemInfo> =>
  invoke<SystemInfo>("system_info");

export const ping = (): Promise<string> => invoke<string>("ping");
