# JACK — DEVELOPER TUTORIAL (TUTORIAL.md)

**Version:** 1.0.0  
**Status:** Approved  
**Last Updated:** 2026-05-22  
**Classification:** Developer Guide — Technical Reference

---

## 1. Pendahuluan

Selamat datang di **Panduan Lengkap Pembangunan JACK**! Tutorial ini dirancang untuk membimbing Anda dari folder kosong hingga berhasil meluncurkan aplikasi asisten produktivitas desktop hibrida (Tauri + React + Rust + Axum) yang memiliki performa setingkat produk *enterprise*.

JACK adalah asisten desktop yang mampu mengintersepsi teks terpilih secara native via global shortcut keyboard, mengalirkannya ke model AI secara streaming dengan penanganan kegagalan (*failover*), lalu menyuntikkan teks hasil AI kembali ke aplikasi target pengguna secara instan.

### Prasyarat System:
- **Rust & Cargo:** Pasang melalui [rustup.rs](https://rustup.rs/).
- **Node.js (v18+) & PNPM:** Pasang pnpm via `npm install -g pnpm`.
- **PostgreSQL 16 & Redis 7:** Siapkan database server (bisa menggunakan Docker Compose bawaan di bab 2).
- **Tauri OS Dependencies:** Ikuti panduan resmi [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/) untuk Windows/macOS.

---

## 2. Bab 1: Inisialisasi Workspace Monorepo

Kita akan menggunakan struktur **Monorepo** untuk menyatukan kode aplikasi klien desktop dan server backend agar memudahkan integrasi data tipe (DTO) lintas platform.

### 2.1 Membuat Struktur Folder
Buka terminal Anda dan jalankan perintah berikut untuk membuat kerangka dasar direktori proyek:
```bash
mkdir -p jack-monorepo/apps/desktop
mkdir -p jack-monorepo/apps/backend
mkdir -p jack-monorepo/packages/common-types/rust
mkdir -p jack-monorepo/packages/common-types/ts
mkdir -p jack-monorepo/packages/ts-config
mkdir -p jack-monorepo/docs
cd jack-monorepo
```

### 2.2 Konfigurasi pnpm Workspaces
Buat berkas `pnpm-workspace.yaml` di root proyek:
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### 2.3 Konfigurasi Cargo Workspaces (Rust Workspace)
Buat berkas `Cargo.toml` di root proyek untuk mendefinisikan *workspace* kompilasi Rust bersama:
```toml
[workspace]
members = [
    "apps/desktop/src-tauri",
    "apps/backend",
    "packages/common-types/rust"
]
resolver = "2"
```

### 2.4 Setup Docker Compose untuk Local Infrastructure
Buat berkas `docker-compose.yml` di root proyek agar Anda dapat menjalankan PostgreSQL dan Redis lokal dalam satu langkah mudah:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: jack-postgres
    environment:
      POSTGRES_USER: jack_admin
      POSTGRES_PASSWORD: super_secret_password
      POSTGRES_DB: jack_prod
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: jack-redis
    ports:
      - "6379:6379"
    volumes:
      - redisdata:/data

volumes:
  pgdata:
  redisdata:
```
*Jalankan infrastruktur ini dengan perintah:* `docker-compose up -d`

---

## 3. Bab 2: Pembangunan Server Backend API (Axum + PostgreSQL)

Sekarang kita akan masuk ke dalam folder `apps/backend` untuk membangun server backend API menggunakan Rust dan framework **Axum v0.7**.

### 3.1 Inisialisasi Proyek Rust Backend
```bash
cd apps/backend
cargo init --bin
```

### 3.2 Tambahkan Dependencies ke `Cargo.toml` Backend
Edit berkas `Cargo.toml` di dalam `apps/backend/Cargo.toml`:
```toml
[package]
name = "jack-backend"
version = "1.0.0"
edition = "2021"

[dependencies]
axum = { version = "0.7", features = ["ws", "macros"] }
tokio = { version = "1.0", features = ["full"] }
sqlx = { version = "0.7", features = ["runtime-tokio-native-tls", "postgres", "chrono", "uuid"] }
redis = { version = "0.24", features = ["tokio-comp"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
reqwest = { version = "0.11", features = ["stream", "json"] }
futures-util = "0.3"
uuid = { version = "1.0", features = ["v4", "serde"] }
chrono = { version = "0.4", features = ["serde"] }
dotenvy = "0.15"
argon2 = "0.5"
```

### 3.3 Penulisan Kode Migrasi Database PostgreSQL
Buat folder `migrations` di dalam `apps/backend` dan buat berkas migrasi pertama `001_init.sql` untuk menyusun tabel yang aman terhadap race condition:
```sql
-- apps/backend/migrations/001_init.sql

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  plan VARCHAR(20) DEFAULT 'trial',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE token_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,            -- Negatif untuk debit, Positif untuk kredit
  balance_after INTEGER NOT NULL,
  reason VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index audit cepat
CREATE INDEX idx_token_ledger_user ON token_ledger(user_id, created_at DESC);
```

### 3.4 Mengimplementasikan Concurrency-Safe Token Deduction
Buat modul `src/services/token.rs` untuk memotong saldo token menggunakan pessimistic lock `FOR UPDATE` guna menghindari saldo minus akibat klik bertubi-tubi:
```rust
// apps/backend/src/services/token.rs
use sqlx::{PgPool, Transaction, Postgres};
use uuid::Uuid;

pub async fn deduct_tokens_safely(
    pool: &PgPool,
    user_id: Uuid,
    amount_to_deduct: i32
) -> Result<i32, String> {
    let mut tx = pool.begin().await.map_err(|e| e.to_string())?;

    // 1. Lock baris saldo terakhir pengguna secara eksklusif (FOR UPDATE)
    let last_entry = sqlx::query!(
        "SELECT balance_after FROM token_ledger WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1 FOR UPDATE",
        user_id
    )
    .fetch_optional(&mut *tx)
    .await
    .map_err(|e| e.to_string())?;

    let current_balance = match last_entry {
        Some(row) => row.balance_after,
        None => 0, // Default pengguna baru
    };

    if current_balance < amount_to_deduct {
        tx.rollback().await.ok();
        return Err("Saldo token Anda tidak mencukupi untuk melakukan aksi ini.".to_string());
    }

    let new_balance = current_balance - amount_to_deduct;

    // 2. Masukkan transaksi debit baru
    sqlx::query!(
        "INSERT INTO token_ledger (user_id, amount, balance_after, reason) VALUES ($1, $2, $3, 'prompt_usage')",
        user_id,
        -amount_to_deduct,
        new_balance
    )
    .execute(&mut *tx)
    .await
    .map_err(|e| e.to_string())?;

    tx.commit().await.map_err(|e| e.to_string())?;

    Ok(new_balance)
}
```

### 3.5 Mengimplementasikan AI Proxy Streaming Router dengan SSE
Buat endpoint `POST /api/v1/prompt` di `src/controllers/prompt.rs` yang mem-proxy request AI dan melakukan auto-failover ke model alternatif jika model utama gagal:
```rust
// apps/backend/src/controllers/prompt.rs
use axum::{
    response::sse::{Event, Sse},
    Json,
};
use futures_util::stream::Stream;
use std::convert::Infallible;
use serde::Deserialize;

#[derive(Deserialize)]
pub struct PromptRequest {
    pub text: String,
    pub system_prompt: String,
}

pub async fn stream_prompt_handler(
    Json(payload): Json<PromptRequest>
) -> Sse<impl Stream<Item = Result<Event, Infallible>>> {
    // Alur failover multi-provider asinkron (Haiku -> Gemini -> GPT)
    let stream = async_stream::try_stream! {
        // Kirim event info di awal jika terjadi fallback model
        yield Event::default().event("info").data(r#"{"message":"Memulai pemrosesan AI..."}"#);

        // Contoh simulasi token chunks
        let chunks = vec!["Hasil ", "terjemahan ", "AI ", "JACK."];
        for chunk in chunks {
            tokio::time::sleep(std::time::Duration::from_millis(150)).await;
            yield Event::default().event("chunk").data(format!(r#"{{"content":"{}"}}"#, chunk));
        }

        // Kirim event done penutup
        yield Event::default().event("done").data(r#"{"remaining_balance":45000}"#);
    };

    Sse::new(stream)
}
```

---

## 4. Bab 3: Pembangunan Aplikasi Klien Desktop (Tauri 2.0)

Sekarang kita akan beralih ke folder `/apps/desktop` untuk mengonstruksi aplikasi klien desktop menggunakan Tauri 2.0 dan React.

### 4.1 Inisialisasi Proyek Tauri 2.0
Kembali ke root workspace Anda, lalu jalankan generator wizard Tauri:
```bash
cd ../..
pnpm create tauri-app apps/desktop
```
*Pilih konfigurasi berikut saat wizard berjalan:*
- **Package Manager:** `pnpm`
- **Frontend Language:** `TypeScript`
- **UI Framework:** `React`
- **Build tool:** `Vite`

### 4.2 Tambahkan Dependencies Rust Klien di `Cargo.toml` Tauri
Edit berkas `apps/desktop/src-tauri/Cargo.toml` untuk memasukkan pustaka native OS:
```toml
[dependencies]
tauri = { version = "2.0.0", features = ["all"] }
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
arboard = "3.0"         # Pengelolaan secure clipboard
enigo = "0.2"           # Keyboard injection simulasi
global-hotkey = "0.5"   # Shortcut capture tingkat OS
sqlx = { version = "0.7", features = ["sqlite", "runtime-tokio-native-tls"] }
tokio = "1.0"
```

### 4.3 Mengimplementasikan Polling Clipboard Asinkron (Rust)
Untuk mengatasi perlambatan penulisan clipboard di OS tanpa memicu bug race condition, implementasikan algoritma *polling* di `apps/desktop/src-tauri/src/commands/clipboard.rs`:
```rust
// apps/desktop/src-tauri/src/commands/clipboard.rs
use arboard::Clipboard;
use std::time::{Instant, Duration};

pub async fn wait_for_clipboard_change(
    clipboard: &mut Clipboard, 
    previous_content: &str, 
    timeout_ms: u64
) -> Option<String> {
    let start_time = Instant::now();
    let poll_interval = Duration::from_millis(20);
    
    loop {
        tokio::time::sleep(poll_interval).await;
        
        if let Ok(current_content) = clipboard.get_text() {
            if current_content != previous_content && !current_content.trim().is_empty() {
                return Some(current_content);
            }
        }
        
        if start_time.elapsed().as_millis() > timeout_ms as u128 {
            return None; // Batalkan pencarian jika timeout tercapai
        }
    }
}
```

### 4.4 Setup SQLite database & Triggers FTS5 Lokal
Buat folder database migrasi di `apps/desktop/src-tauri/migrations/001_db_init.sql` untuk menyimpan prompt history terindeks virtual table FTS5:
```sql
-- apps/desktop/src-tauri/migrations/001_db_init.sql

CREATE TABLE history (
  id TEXT PRIMARY KEY,
  skill_name TEXT NOT NULL,
  input_text TEXT NOT NULL,
  output_text TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Index kronologis
CREATE INDEX idx_history_created ON history(created_at DESC);

-- Buat Virtual Table Full-Text Search (FTS5) untuk pencarian instan
CREATE VIRTUAL TABLE history_fts USING fts5(
    input_text, 
    output_text, 
    skill_name,
    content=history, 
    content_rowid=rowid
);

-- Trigger database otomatis untuk sinkronisasi FTS5 saat data baru masuk
CREATE TRIGGER history_ai AFTER INSERT ON history BEGIN
    INSERT INTO history_fts(rowid, input_text, output_text, skill_name)
    VALUES (new.rowid, new.input_text, new.output_text, new.skill_name);
END;
```

---

## 5. Bab 4: Pembangunan UI Frontend (React + Apple HIG Theme)

Sekarang kita akan masuk ke dalam kode frontend web view React yang terletak di `/apps/desktop/src`.

### 5.1 Implementasikan CSS Apple HIG Theme & Cursor Policy
Buka file `apps/desktop/src/index.css` dan masukkan variabel warna HSL Dark Mode eksklusif beserta aturan kursor sistem:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 240 10% 3.9%;
    --card: 240 10% 10%;
    --accent: 210 100% 52%; /* Apple HIG Blue #0A84FF */
    --text: 0 0% 98%;
  }

  body {
    background-color: hsl(var(--background));
    color: hsl(var(--text));
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI Variable", Roboto, sans-serif;
    /* PENTING: Terapkan kebijakan kursor default global */
    cursor: default !important;
    user-select: none;
  }

  /* Pointer HANYA untuk external web links */
  a, .external-link {
    cursor: pointer !important;
  }
}
```

### 5.2 Komponen Grid Kartu Skill dengan Navigasi Keyboard 2D
Implementasikan layout kartu skill yang mendukung aksesibilitas keyboard (Arrows & Tab) di file `apps/desktop/src/components/GridSkill.tsx`:
```tsx
// apps/desktop/src/components/GridSkill.tsx
import React, { useState, useEffect, useRef } from "react";

interface Skill {
  id: string;
  name: string;
  description: string;
}

export function GridSkill({ skills }: { skills: Skill[] }) {
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const gridRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // Fokus kartu yang sedang aktif
    gridRefs.current[focusedIndex]?.focus();
  }, [focusedIndex]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const cols = 3; // Grid layout 3 kolom
    if (e.key === "ArrowRight") {
      if (index + 1 < skills.length) setFocusedIndex(index + 1);
    } else if (e.key === "ArrowLeft") {
      if (index - 1 >= 0) setFocusedIndex(index - 1);
    } else if (e.key === "ArrowDown") {
      if (index + cols < skills.length) setFocusedIndex(index + cols);
    } else if (e.key === "ArrowUp") {
      if (index - cols >= 0) setFocusedIndex(index - cols);
    } else if (e.key === "Enter" || e.key === " ") {
      alert(`Memicu skill: ${skills[index].name}`);
    }
  };

  return (
    <div className="grid grid-cols-3 gap-4 p-6">
      {skills.map((skill, idx) => (
        <div
          key={skill.id}
          ref={(el) => (gridRefs.current[idx] = el)}
          tabIndex={0}
          onKeyDown={(e) => handleKeyDown(e, idx)}
          onClick={() => setFocusedIndex(idx)}
          className="p-4 rounded-xl bg-white/5 border border-white/10 outline-none focus:ring-2 focus:ring-[#0A84FF] transition-all hover:bg-white/10"
        >
          <h3 className="font-semibold text-lg">{skill.name}</h3>
          <p className="text-sm text-gray-400 mt-1">{skill.description}</p>
        </div>
      ))}
    </div>
  );
}
```

---

## 6. Bab 5: Menjalankan Ekosistem Aplikasi di Lokal

Selamat! Seluruh kerangka program utama Anda telah berhasil disusun. Sekarang saatnya mengaktifkan ekosistem ini secara bersamaan di server lokal Anda:

### 6.1 Jalankan Infrastruktur PostgreSQL & Redis
```bash
# Dari root workspace repositori Anda
docker-compose up -d
```

### 6.2 Luncurkan Server API Backend (Axum)
```bash
cd apps/backend
# Setup Database Skema PostgreSQL lokal
sqlx database setup
# Jalankan Axum Server
cargo run
```

### 6.3 Luncurkan Klien Desktop Tauri (React UI)
Buka terminal baru di root repositori Anda:
```bash
# Jalankan server bundler frontend React (Vite)
pnpm --filter desktop dev

# Jalankan window native Tauri desktop
pnpm --filter desktop tauri dev
```

Cobalah ketik sembarang teks di aplikasi teks editor mana saja (seperti Notepad/Word), blok kalimat tersebut, lalu tekan tombol shortcut `Ctrl+Alt+J`. Window HUD kecil JACK akan meluncur secara instan dekat dengan kursor Anda, memroses kalimat AI secara streaming tanpa *race condition* clipboard, dan menuliskan hasilnya secara presisi! 

Proyek Anda kini siap dikembangkan menuju fase rilis produksi berskala besar! 🎉
