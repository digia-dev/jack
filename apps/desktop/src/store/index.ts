import { create } from "zustand";

// ─── UI State ─────────────────────────────────────────────────────────────────

interface UiState {
  /** Currently active skill panel */
  activeSkillId: string | null;
  /** Whether the HUD overlay is visible */
  hudVisible: boolean;
  /** Whether the processing pill is spinning */
  processing: boolean;
  setActiveSkill: (id: string | null) => void;
  setHudVisible: (v: boolean) => void;
  setProcessing: (v: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeSkillId: null,
  hudVisible: false,
  processing: false,
  setActiveSkill: (id) => set({ activeSkillId: id }),
  setHudVisible: (v) => set({ hudVisible: v }),
  setProcessing: (v) => set({ processing: v }),
}));

// ─── App Settings State ───────────────────────────────────────────────────────

interface SettingsState {
  /** Which AI provider is active */
  provider: "openai" | "anthropic" | "gemini";
  /** Global shortcut key combo */
  hotkey: string;
  setProvider: (p: SettingsState["provider"]) => void;
  setHotkey: (k: string) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  provider: "anthropic",
  hotkey: "Ctrl+Shift+Space",
  setProvider: (provider) => set({ provider }),
  setHotkey: (hotkey) => set({ hotkey }),
}));
