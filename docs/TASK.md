# TASK.md — JACK Development Task Breakdown

## Project Information

| Item         | Value                             |
| ------------ | --------------------------------- |
| Project      | JACK                              |
| Type         | AI Desktop Productivity Assistant |
| Platform     | Windows & macOS                   |
| Stack        | Tauri + Rust + React              |
| UI           | Apple HIG Dark Mode               |
| AI Type      | Multi Provider AI Assistant       |
| Architecture | Hybrid Local + Cloud              |
| Target       | MVP → Production                  |

---

# 1. PROJECT PHASES

| Phase    | Name                       | Priority |
| -------- | -------------------------- | -------- |
| Phase 1  | Foundation Setup           | Critical |
| Phase 2  | Core Architecture          | Critical |
| Phase 3  | UI System                  | Critical |
| Phase 4  | AI Engine                  | Critical |
| Phase 5  | Skills System              | Critical |
| Phase 6  | Text Transformation Engine | Critical |
| Phase 7  | History & Database         | High     |
| Phase 8  | Templates System           | High     |
| Phase 9  | Billing & Tokens           | Medium   |
| Phase 10 | Optimization & Security    | High     |
| Phase 11 | Packaging & Distribution   | High     |

---

# 2. FOUNDATION SETUP TASKS

## 2.1 Repository Initialization

### Tasks

* [x] Initialize monorepo structure
* [ ] Setup Git repository
* [ ] Configure branch strategy
* [ ] Configure commit convention
* [ ] Setup environment variables
* [x] Setup workspace structure
* [ ] Configure development scripts

### Deliverables

* Working repository
* Standardized project structure
* Development environment ready

---

## 2.2 Tauri Setup

### Tasks

* [ ] Initialize Tauri app
* [ ] Configure Rust backend
* [ ] Configure React frontend
* [ ] Configure IPC communication
* [ ] Configure app permissions
* [ ] Configure window system
* [ ] Configure tray icon
* [ ] Configure startup behavior

### Deliverables

* Working Tauri application
* Desktop-native communication layer

---

## 2.3 Frontend Setup

### Tasks

* [ ] Install React
* [ ] Install TailwindCSS
* [ ] Install Framer Motion
* [ ] Install Zustand
* [ ] Install TanStack Query
* [ ] Install React Router
* [ ] Configure folder structure
* [ ] Setup theme system

### Deliverables

* Frontend architecture
* Design system foundation

---

# 3. DESIGN SYSTEM IMPLEMENTATION

## 3.1 Global Theme

### Tasks

* [ ] Implement dark theme (dark mode ONLY — light mode post-MVP)
* [ ] Implement Apple blue accent color (#0A84FF) — purple hanya untuk Pro plan indicator
* [ ] Configure typography system (SF Pro / Segoe UI Variable)
* [ ] Configure spacing system (4pt base grid)
* [ ] Configure shadow system
* [ ] Configure glassmorphism utilities
* [ ] Create reusable UI variables
* [ ] **[CRITICAL]** Implement global cursor policy: `cursor: default` untuk semua elemen, `cursor: pointer` HANYA untuk external URL links
* [ ] Add `font-feature-settings: "tnum"` untuk semua angka / token balance display
* [ ] Token balance display: tambahkan human-readable estimate ("≈ 1.700 balasan CS")

### Deliverables

* Global design system
* Reusable styling foundation

---

## 3.2 UI Components

### Tasks

* [ ] Build button components
* [ ] Build input components
* [ ] Build modal system
* [ ] Build toast notifications
* [ ] Build sidebar navigation
* [ ] Build dropdown system
* [ ] Build loading indicators
* [ ] Build card components
* [ ] Build table system
* [ ] Build tabs system

### Deliverables

* Reusable UI component library

---

## 3.3 Animation System

### Tasks

* [ ] Configure Framer Motion
* [ ] Create page transitions
* [ ] Create modal animations
* [ ] Create hover animations
* [ ] Create loading animations
* [ ] Create skeleton loaders
* [ ] Optimize animation performance

### Deliverables

* Smooth UI interaction system

---

# 4. WINDOWS INTEGRATION TASKS

## 4.1 Global Shortcut System

### Tasks

* [ ] Register global shortcuts
* [ ] Create shortcut manager
* [ ] Create shortcut settings UI
* [ ] Add conflict detection
* [ ] Add shortcut persistence
* [ ] Add multi-shortcut support

### Default Shortcuts

| Action        | Shortcut       |
| ------------- | -------------- |
| Open AI       | Ctrl + Alt + P |
| Prompt Editor | Ctrl + Alt + O |
| Search        | Ctrl + K       |

---

## 4.2 Text Selection Detection

### Tasks

* [ ] Detect selected text
* [ ] Read clipboard content
* [ ] Create clipboard manager
* [ ] **[CRITICAL]** Replace `thread::sleep(80ms)` dengan clipboard **polling + timeout** (polling 20ms interval, timeout 500ms) — mengganti fixed delay yang tidak reliable di Excel/Word
* [ ] Create selection fallback system
* [ ] Handle multi-app compatibility
* [ ] Handle browser support
* [ ] Handle Office support

### Deliverables

* Cross-application text selection system

---

## 4.3 Text Replacement Engine

### Tasks

* [ ] Implement auto replace
* [ ] Implement safe replace
* [ ] Add undo system
* [ ] Add replace confirmation
* [ ] Handle large text
* [ ] Handle formatting preservation

### Deliverables

* Production-ready text replacement engine

---

# 5. AI ENGINE TASKS

## 5.1 Multi Provider System

### Tasks

* [ ] Create provider abstraction layer
* [ ] Create provider manager
* [ ] Create provider switching
* [ ] **[HIGH]** Create provider fallback system dengan hierarchy: Primary (claude-haiku-3-5) → Fallback (gemini-flash-2) → Last resort (gpt-4o-mini)
* [ ] **[HIGH]** Exponential backoff: retry primary 1×, failover ke fallback jika gagal 2×
* [ ] **[HIGH]** Kirim SSE event type `info` (bukan error) saat terjadi model fallback
* [ ] **[CRITICAL]** Implementasi offline detection: health check ke `GET /health` setiap 30 detik (background)
* [ ] **[CRITICAL]** Jika offline: tray icon menampilkan warning dot kuning
* [ ] **[CRITICAL]** Jika user tekan shortcut saat offline: langsung tampilkan toast tanpa tunggu timeout
* [ ] Add provider health check
* [ ] Add timeout handling

### Providers

* [ ] OpenAI
* [ ] Gemini
* [ ] Claude
* [ ] OpenRouter
* [ ] Ollama
* [ ] LM Studio

---

## 5.2 API Key Management

### Tasks

* [ ] Create secure API storage
* [ ] Encrypt API keys
* [ ] Add provider validation
* [ ] Add connection testing
* [ ] Add API usage monitoring

### Deliverables

* Secure AI credential system

---

## 5.3 AI Request Engine

### Tasks

* [ ] Create request builder
* [ ] Create streaming response handler
* [ ] Create retry mechanism
* [ ] Create token counter
* [ ] Create cost estimation
* [ ] Create response parser

### Deliverables

* AI processing engine

---

# 6. SKILLS SYSTEM TASKS

## 6.1 Skills CRUD

### Tasks

* [ ] Create skill schema (dengan kolom `schema_version INTEGER DEFAULT 1` untuk migrasi)
* [ ] Create add skill flow
* [ ] Create edit skill flow
* [ ] Create delete skill flow
* [ ] Create duplicate skill
* [ ] Create export/import skill (per-item)
* [ ] **[LOW]** Export All Skills → single `.jackskillpack` file (JSON array) untuk backup/transfer
* [ ] **[MEDIUM]** Skill schema migration: saat app update, jalankan migration script untuk upgrade `schema_version` lama

### Deliverables

* Full skills management system

---

## 6.2 Skills UI

### Tasks

* [ ] Create skills page
* [ ] **[MEDIUM]** Create skill cards menggunakan **Lucide icon + colored container** (bukan emoji) — konsisten cross-platform
* [ ] Create detail panel
* [ ] Create category filters
* [ ] Create search system
* [ ] Create favorite system
* [ ] **[LOW]** Keyboard navigation di skill grid: Tab (next card), Arrow keys (2D nav), Enter/Space (buka detail), E (edit)

### Deliverables

* Production-ready skills interface

---

## 6.3 Skill Execution System

### Tasks

* [ ] Create skill execution pipeline
* [ ] Attach prompts dynamically
* [ ] Add variable injection
* [ ] Add prompt validation
* [ ] Add context injection
* [ ] Add AI memory handling

### Deliverables

* Intelligent AI execution system

---

# 7. TEMPLATE SYSTEM TASKS

## 7.1 Built-in Templates

### Tasks

* [ ] Create template database
* [ ] Create categories
* [ ] Create template preview
* [ ] Create template execution
* [ ] Create template search

### Categories

* Writing
* Marketing
* Translation
* HR
* Coding
* Data
* Business

---

## 7.2 Template UI

### Tasks

* [ ] Create template cards
* [ ] Create detail modal
* [ ] Create quick use flow
* [ ] Create favorite templates
* [ ] Create template filters

### Deliverables

* Ready-to-use template system

---

# 8. HISTORY SYSTEM TASKS

## 8.1 Database Design

### Tasks

* [ ] Design SQLite schema (skills, history, settings, app_skill_mapping)
* [ ] Create migrations
* [ ] **[HIGH]** Create indexing: `CREATE INDEX idx_history_created_at ON history(created_at DESC)` dan `idx_history_skill_id`
* [ ] **[HIGH]** Create FTS5 virtual table untuk full-text search history (input_text, output_text, skill_name)
* [ ] **[MEDIUM]** Create database cleanup job (background thread saat startup): hapus history > 90 hari, VACUUM max 1x/minggu
* [ ] Create backup strategy

### Tables

* users
* skills (dengan kolom schema_version)
* templates
* history (dengan FTS5 virtual table)
* providers
* settings
* billing
* token_usage

---

## 8.2 History Engine

### Tasks

* [ ] Save AI transformations
* [ ] Save metadata
* [ ] Save token usage
* [ ] Save execution duration
* [ ] Add retry execution
* [ ] Add restore history

### Deliverables

* Transformation audit system

---

## 8.3 History UI

### Tasks

* [ ] Create history table
* [ ] Create detail preview
* [ ] Create filters
* [ ] Create timeline UI
* [ ] Create search history
* [ ] Create export history

### Deliverables

* Activity tracking interface

---

# 9. BILLING & TOKEN SYSTEM

## 9.1 Billing Backend

### Tasks

* [ ] Create token calculation
* [ ] Create usage tracking
* [ ] Create pricing logic
* [ ] **[CRITICAL]** Token ledger **atomic transaction**: gunakan `SELECT ... FOR UPDATE` (PostgreSQL) atau Redis DECRBY atomic untuk cegah balance negatif saat concurrent requests
* [ ] Create subscription handling
* [ ] Create invoice generation (PDF template: logo, NPWP field, format Rp, cap LUNAS)
* [ ] **[HIGH]** Re-engagement email automation via Resend (3 cron jobs):
  * 7 hari tidak aktif: "Kamu punya X token yang belum dipakai"
  * 14 hari tidak aktif: email dengan tips skill baru
  * 30 hari tidak aktif: email dengan 10.000 bonus token untuk kembali
* [ ] **[CRITICAL]** Referral system: generate referral link, +30.000 token untuk referer, +10.000 token bonus untuk referee

### Deliverables

* Billing engine

---

## 9.2 Payment Integration

### Tasks

* [ ] Integrate Midtrans
* [ ] Integrate QRIS
* [ ] Integrate GoPay
* [ ] Integrate DANA
* [ ] Integrate bank transfer
* [ ] **[HIGH]** Idempotency key untuk `POST /billing/topup`: client generate UUID, server simpan di Redis TTL 24 jam untuk cegah double charge
* [ ] **[MEDIUM]** Auto-topup untuk e-wallet: ubah pendekatan menjadi "top-up reminder" notifikasi (e-wallet tidak bisa auto-charge)

### Deliverables

* Indonesia payment gateway system

---

## 9.3 Billing UI

### Tasks

* [ ] Create token overview
* [ ] Create billing dashboard
* [ ] Create transaction history
* [ ] Create invoice view
* [ ] Create package selector

### Deliverables

* Billing interface

---

# 10. POPUP & MODAL TASKS

## 10.1 AI Processing Popup

### Tasks

* [ ] **[HIGH]** Buat Tauri window **terpisah** untuk processing pill (`label: "processing-pill"`)
* [ ] **[HIGH]** Set `alwaysOnTop: true`, `decorations: false`, `transparent: true`, `skipTaskbar: true` pada window tersebut
* [ ] Create streaming indicator di dalam pill window
* [ ] Create cancel action (Escape key)
* [ ] States: processing (spinner biru), done (checkmark hijau, auto-dismiss 2s), error (X merah), cancelled

### Deliverables

* Always-on-top processing pill window

---

## 10.2 Skill Popup

### Tasks

* [ ] Create new skill modal
* [ ] Create edit skill modal
* [ ] Create validation system
* [ ] Create category selector

---

## 10.3 Notification System

### Tasks

* [ ] Create success toast
* [ ] Create warning toast
* [ ] Create error toast
* [ ] Create progress notifications

### Deliverables

* Global notification system

---

# 11. SETTINGS TASKS

## 11.1 General Settings

### Tasks

* [ ] Theme settings — **dark mode ONLY**: tampilkan informasi "Light mode akan tersedia di pembaruan mendatang"
* [ ] Language settings
* [ ] Startup settings
* [ ] Tray settings
* [ ] Notification settings

---

## 11.2 AI Settings

### Tasks

* [ ] Provider configuration
* [ ] Model selection
* [ ] Temperature settings
* [ ] Max token settings
* [ ] Streaming settings

---

## 11.3 Security Settings

### Tasks

* [ ] API encryption
* [ ] Local storage protection
* [ ] Secure credential vault
* [ ] Session management
* [ ] **[MEDIUM]** Tauri CSP configuration di `tauri.conf.json`:
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.hijack.id; connect-src https://api.hijack.id`
* [ ] **[MEDIUM]** Sanitize skill system prompt sebelum di-render (DOMPurify atau Tauri HTML escaping) untuk cegah XSS

---

# 12. PERFORMANCE OPTIMIZATION

## 12.1 Frontend Optimization

### Tasks

* [ ] Reduce rerenders
* [ ] Optimize animations
* [ ] Lazy load pages
* [ ] Optimize bundle size
* [ ] Reduce memory usage

---

## 12.2 Backend Optimization

### Tasks

* [ ] Optimize Rust performance
* [ ] Optimize IPC calls
* [ ] Optimize database queries
* [ ] Optimize AI requests

---

# 13. TESTING TASKS

## 13.1 Frontend Testing

### Tasks

* [ ] Component testing
* [ ] Interaction testing
* [ ] UI snapshot testing
* [ ] Accessibility testing

---

## 13.2 Backend Testing

### Tasks

* [ ] API testing
* [ ] AI provider testing
* [ ] Database testing
* [ ] Shortcut testing

---

## 13.3 End-to-End Testing

### Tasks

* [ ] Workflow testing
* [ ] Text replacement testing
* [ ] AI generation testing
* [ ] Multi-window testing

---

# 14. PACKAGING & RELEASE

## 14.1 Build Pipeline

### Tasks

* [ ] Setup CI/CD
* [ ] Setup auto build
* [ ] Setup release pipeline
* [ ] Setup versioning

---

## 14.2 Windows Packaging

### Tasks

* [ ] Generate installer
* [ ] Configure auto updater
* [ ] Configure signing
* [ ] Configure portable version

---

## 14.3 Release Assets

### Tasks

* [ ] Create app icon
* [ ] Create splash screen
* [ ] Create installer assets
* [ ] Create onboarding assets

---

# 15. DOCUMENTATION TASKS

## 15.1 Developer Documentation

### Tasks

* [ ] Setup README
* [ ] Setup architecture docs
* [ ] Setup API docs
* [ ] Setup database docs

---

## 15.2 User Documentation

### Tasks

* [ ] Create onboarding guide
* [ ] Create shortcut guide
* [ ] Create skills guide
* [ ] Create billing guide

---

## 16. MVP PRIORITY FEATURES

## Critical MVP

* [ ] Global shortcut
* [ ] Text selection dengan clipboard polling (bukan fixed sleep)
* [ ] AI transform dengan provider fallback hierarchy
* [ ] Replace text
* [ ] Skills system (dengan schema_version dan Lucide icons)
* [ ] Multi provider AI dengan offline detection
* [ ] History system (dengan FTS5 search index)
* [ ] Processing pill (always-on-top Tauri window)
* [ ] HUD dengan boundary detection algorithm
* [ ] Dashboard UI (token balance dengan human-readable estimate)
* [ ] SQLite storage
* [ ] Referral system (simple link: +30k referer, +10k referee)
* [ ] Token ledger atomic transaction
* [ ] Tauri CSP configuration
* [ ] Pre-permission screen sebelum macOS Accessibility dialog
* [ ] Dark mode only (hapus opsi Light/System dari Settings)

---

# 17. POST-MVP FEATURES

## Future Expansion

* [ ] Cloud sync
* [ ] Team workspace
* [ ] Voice AI
* [ ] AI agents
* [ ] Workflow automation
* [ ] Plugin marketplace
* [ ] OCR image understanding
* [ ] File analysis AI
* [ ] Local AI runtime
* [ ] Mobile companion app

---

# 18. SUGGESTED PROJECT STRUCTURE

```txt
/apps
  /desktop
  /frontend
  /backend

/packages
  /ui
  /database
  /shared
  /types
  /ai-engine

/docs
  PRD.md
  DESIGN.md
  API.md
  TASK.md

/assets
  /icons
  /branding
  /illustrations
```

---

# 19. DEVELOPMENT ORDER

## Recommended Order

1. Foundation
2. Tauri Setup
3. Design System
4. Global Shortcut
5. AI Engine
6. Skills System
7. Text Replacement
8. History System
9. Templates
10. Billing
11. Optimization
12. Packaging

---

# 20. FINAL DEVELOPMENT GOAL

Target akhir JACK adalah menjadi:

* AI productivity operating layer
* contextual desktop AI
* reusable AI workflow engine
* professional AI assistant
* AI-native desktop ecosystem

Bukan sekadar AI chat app desktop.

Namun platform kerja AI profesional untuk Windows.

---

# END OF TASK.md
