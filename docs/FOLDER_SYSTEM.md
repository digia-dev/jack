# JACK — REPOSITORY FOLDER STRUCTURE (FOLDER_SYSTEM.md)

**Version:** 1.0.0  
**Status:** Approved  
**Last Updated:** 2026-05-22  
**Classification:** Internal — Confidential

---

## 1. Ikhtisar Arsitektur Repositori (Monorepo)

JACK dikembangkan dengan arsitektur **Monorepo** untuk menyatukan kode aplikasi desktop (Tauri) dan kode server backend (Axum) ke dalam satu repositori kerja tunggal. Desain ini mempermudah pelacakan git history, integrasi CI/CD, dan koordinasi perubahan skema data/API secara simultan.

Struktur folder repositori diorganisasikan sebagai berikut:

```
jack-monorepo/
├── .github/                 # Alur CI/CD GitHub Actions (build & release)
├── apps/                    # Aplikasi mandiri yang dapat dijalankan
│   ├── desktop/             # Aplikasi desktop klien (Tauri + React)
│   └── backend/             # Server backend API (Axum + PostgreSQL)
├── packages/                # Kode bersama & konfigurasi yang di-share
│   ├── common-types/        # Definisi TypeScript / Rust model API bersama
│   └── ts-config/           # Konfigurasi ESLint, Prettier, & TypeScript
├── docs/                    # Dokumentasi arsitektur, PRD, & spesifikasi teknis
└── Cargo.toml               # Cargo Workspace root (manajemen package Rust)
```

---

## 2. Rincian Pohon Direktori & Peta File

Berikut adalah struktur folder lengkap beserta penjelasan fungsional setiap direktori kunci:

```
.
├── .github/
│   └── workflows/
│       ├── build-desktop.yml      # CI/CD cross-compilation msi/dmg & apple notarization
│       └── deploy-backend.yml     # CI/CD deployment backend server ke VPS
├── apps/
│   ├── desktop/                   # === TAURI DESKTOP CLIENT ===
│   │   ├── src-tauri/             # Rust Native Core
│   │   │   ├── src/
│   │   │   │   ├── commands/      # Tauri IPC Command Handlers
│   │   │   │   │   ├── clipboard.rs  # Algoritma polling & write clipboard
│   │   │   │   │   ├── db.rs         # Operasi database local SQLite CRUD
│   │   │   │   │   └── selection.rs  # Simulasi keyboard selection (Ctrl+C/V)
│   │   │   │   ├── db/            # Setup database local SQLite
│   │   │   │   │   ├── connection.rs # Pool & connection manager SQLite
│   │   │   │   │   └── migrations/   # Script migrasi lokal SQLite (schema_version)
│   │   │   │   ├── windows/       # Windowing logic & config
│   │   │   │   │   ├── hud.rs        # Boundary calculation & HUD window init
│   │   │   │   │   └── pill.rs       # Setup always-on-top transparent processing pill
│   │   │   │   ├── main.rs        # Entry point Tauri native, setup tray, & event loop
│   │   │   │   └── tray.rs        # Konfigurasi system tray & status indicators (offline dot)
│   │   │   ├── Cargo.toml         # Dependencies Rust klien (arboard, enigo, global-hotkey, sqlx)
│   │   │   └── tauri.conf.json    # Konfigurasi Tauri (jendela, izin CSP, bundler info)
│   │   ├── src/                   # React Frontend UI
│   │   │   ├── assets/            # Global images, static SVGs
│   │   │   ├── components/        # Reusable UI Elements (Apple HIG Dark Mode)
│   │   │   │   ├── ui/            # Base components (Button, Modal, Toast, Tooltip)
│   │   │   │   ├── GridSkill.tsx  # Grid kartu skill dengan navigasi keyboard
│   │   │   │   └── ProcessingPill.tsx # Floating streaming visualizer
│   │   │   ├── hooks/             # React Custom Hooks
│   │   │   │   ├── useClipboard.ts # Handler clipboard transfer di frontend
│   │   │   │   ├── useNetwork.ts   # Network monitoring & status offline detection
│   │   │   │   └── useSkills.ts    # React-Query caching untuk CRUD database lokal
│   │   │   ├── pages/             # Alur layout navigasi utama
│   │   │   │   ├── Dashboard.tsx  # Halaman ringkasan, riwayat token, status akun
│   │   │   │   ├── History.tsx    # Master-detail log riwayat (FTS5 search)
│   │   │   │   ├── Settings.tsx   # Pengaturan umum (Dark Mode only info, startup, delay)
│   │   │   │   └── Skills.tsx     # Manajemen skill CRUD & preset template
│   │   │   ├── store/             # Zustand Global State Management
│   │   │   │   └── useUIStore.ts  # HUD toggles, active skill state
│   │   │   ├── App.tsx            # Root component React, React Router paths
│   │   │   ├── index.css          # Core CSS variables, Tailwind classes
│   │   │   └── main.tsx           # Entry point React frontend
│   │   ├── tailwind.config.js     # Konfigurasi Tailwind (custom HSL Apple colors)
│   │   └── package.json           # Dependencies npm frontend (React, Framer Motion, Lucide-react)
│   │
│   └── backend/                   # === AXUM API SERVER ===
│       ├── migrations/            # Script migrasi skema database PostgreSQL
│       │   ├── 001_init_users.sql
│       │   ├── 002_token_ledger.sql  # Skema pessimistic locking for update
│       │   └── 003_payments.sql      # Skema pembayaran & idempotency key
│       ├── src/
│       │   ├── controllers/       # HTTP Request Handlers (Axum routes implementation)
│       │   │   ├── auth.rs        # Logika registrasi, login, logout, & session
│       │   │   ├── billing.rs     # Midtrans checkout, topup, & idempotency key verification
│       │   │   ├── prompt.rs      # AI router engine, token usage logging, SSE streamer
│       │   │   └── skill.rs       # API template skill retrieval (ETag validation)
│       │   ├── middleware/        # Interseptor Request/Response
│       │   │   ├── auth.rs        # Validasi JWT token (clean sub, email, plan payload)
│       │   │   └── rate_limit.rs  # Integrasi Redis untuk rate limit endpoint
│       │   ├── models/            # Struktur data Entity mapping (PostgreSQL / Redis)
│       │   ├── services/          # Logika Bisnis & Core Engine
│       │   │   ├── ai_router.rs   # Algoritma fallback model (Claude -> Gemini -> GPT)
│       │   │   ├── email.rs       # Integrasi email transaksional & re-engagement (Resend)
│       │   │   └── payment_gate.rs# Integrasi callback & checkouts Midtrans
│       │   ├── config.rs          # Parsing environment variables
│       │   ├── main.rs            # Entry point backend server, initialize pool connection
│       │   └── routes.rs          # Definis routing endpoint backend `/api/v1`
│       └── Cargo.toml             # Dependencies Rust backend (axum, tokio, sqlx postgres, redis)
│
├── packages/                      # === SHARED UTILITIES & TYPES ===
│   ├── common-types/
│   │   ├── ts/                    # DTOs format JSON untuk TypeScript
│   │   │   └── index.d.ts
│   │   └── rust/                  # Rust Struct DTO shareable
│   │       └── src/lib.rs
│   └── ts-config/
│       ├── eslint.config.js
│       └── tsconfig.base.json
│
├── docs/                          # === PROYEK DOKUMENTASI ===
│   ├── API.md                     # Spesifikasi endpoint, rate limit, SSE fallback
│   ├── DATABASE.md                # Spesifikasi detail skema PostgreSQL & SQLite
│   ├── FOLDER_SYSTEM.md           # Peta pemetaan repositori monorepo ini
│   ├── JACK_DESIGN.md             # Standardisasi token visual Apple HIG Dark Mode
│   ├── JACK_PRD.md                # Kebutuhan produk MVP dan model bisnis
│   ├── JACK_IMPROVEMENT_REPORT.md # Analisis 34 temuan perbaikan arsitektur & desain
│   ├── TECH_SYSTEM.md             # Desain interaksi sistem, polling & security compliance
│   └── TASK.md                    # Roadmap daftar pekerjaan pengerjaan proyek
│
├── .gitignore
├── pnpm-workspace.yaml            # Konfigurasi Monorepo pnpm workspaces
└── Cargo.toml                     # Konfigurasi Monorepo Rust workspaces
```

---

## 3. Penjelasan Berkas Vital & Perannya

| Jalur Berkas | Kategori | Peran Teknis & Fungsional |
|--------------|----------|---------------------------|
| `Cargo.toml` (Root) | Workspace Config | Mendefinisikan cargo workspaces untuk menyatukan build Rust pada direktori `apps/desktop/src-tauri` dan `apps/backend` dalam satu shared dependency cache. |
| `tauri.conf.json` | Tauri Config | Mengatur konfigurasi jendela native (`main`, `hud`, `processing-pill`), perizinan CSP WebView, target bundler build msi/dmg, serta signature auto-updater. |
| `apps/desktop/src-tauri/src/main.rs` | Rust Entry | Entry point aplikasi desktop, menginisialisasi registry hotkey global, tray icon menu, database SQLite lokal, serta penanganan event loop OS. |
| `apps/desktop/src-tauri/src/commands/clipboard.rs` | Rust Module | Berisi algoritma **polling clipboard** (`wait_for_clipboard_change`) yang memeriksa perubahan clipboard setiap 20ms dengan timeout 500ms. |
| `apps/desktop/src/index.css` | UI Stylesheet | Deklarasi inti token warna visual Apple HIG, font SF Pro, utility glassmorphism, serta global cursor default stylesheet rules. |
| `apps/backend/src/services/ai_router.rs` | Backend Core | Mesin pintar (Smart Router) yang melalukan request streaming SSE ke provider AI dan menangani fallback model otomatis (Claude ➔ Gemini ➔ GPT) saat terjadi kegagalan koneksi. |
| `apps/backend/src/controllers/billing.rs` | Backend Core | Endpoint penanganan integrasi pembayaran Midtrans, callback payment notification, verifikasi `Idempotency-Key` via Redis, dan proses atomic token balance write. |

---

## 4. Panduan Alur Kerja Pengembangan (Quick Start CLI)

Untuk menjalankan ekosistem monorepo ini pada lingkungan lokal Anda, ikuti tata cara instruksi CLI berikut:

### 4.1 Inisialisasi Project (Setup Dependensi)
```bash
# 1. Install dependensi package javascript monorepo root
pnpm install

# 2. Setup environment file di backend & desktop
cp apps/backend/.env.example apps/backend/.env
cp apps/desktop/.env.example apps/desktop/.env
```

### 4.2 Menjalankan Backend Dev Environment
```bash
# 1. Masuk ke direktori backend
cd apps/backend

# 2. Jalankan migrasi database PostgreSQL lokal
sqlx database setup

# 3. Jalankan server backend asinkron dengan fitur hot-reload cargo watch
cargo watch -x run
```

### 4.3 Menjalankan Desktop App Dev Environment
Tauri membutuhkan server frontend React berjalan sebagai landasan rendering WebView.
```bash
# Buka tab terminal baru dari monorepo root

# 1. Jalankan server frontend React secara lokal
pnpm --filter desktop dev

# 2. Pada tab terminal lain, luncurkan Tauri native window desktop
pnpm --filter desktop tauri dev
```

### 4.4 Menjalankan Database Maintenance & Test Suite
```bash
# Menjalankan unit testing di modul backend
pnpm --filter backend test

# Menjalankan unit testing integrasi di modul tauri desktop
pnpm --filter desktop test
```
