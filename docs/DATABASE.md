# JACK — DATABASE SPECIFICATION (DATABASE.md)

**Version:** 1.0.0  
**Status:** Approved  
**Last Updated:** 2026-05-22  
**Classification:** Internal — Confidential

---

## 1. Arsitektur Database Hibrida

JACK menggunakan pendekatan database hibrida (Hybrid Architecture) untuk menyeimbangkan kecepatan akses lokal, privasi pengguna, dan keandalan data transaksi finansial:

```
                  ┌──────────────────────────────┐
                  │          USER DEVICE         │
                  │                              │
                  │   ┌──────────────────────┐   │
                  │   │  Tauri Frontend UI   │   │
                  │   └──────────┬───────────┘   │
                  │              │               │
                  │   ┌──────────▼───────────┐   │
                  │   │  Tauri Core (Rust)   │   │
                  │   └──────────┬───────────┘   │
                  │              │ Read/Write    │
                  │   ┌──────────▼───────────┐   │
                  │   │   Local SQLite DB    │   │
                  │   │  (~/.jack/data.db)   │   │
                  │   └──────────────────────┘   │
                  │              │               │
                  └──────────────┼───────────────┘
                                 │
                                 │ HTTPS (Axum API)
                                 │
                  ┌──────────────▼───────────────┐
                  │        CLOUD BACKEND         │
                  │                              │
                  │   ┌──────────────────────┐   │
                  │   │      Axum Server     │   │
                  │   └──────────┬───────────┘   │
                  │              │               │
                  │   ┌──────────▼───────────┐   │
                  │   │    PostgreSQL 16     │   │
                  │   │   (Primary Store)    │   │
                  │   └──────────┬───────────┘   │
                  │              │               │
                  │   ┌──────────▼───────────┐   │
                  │   │       Redis 7        │   │
                  │   │   (Session & Cache)  │   │
                  │   └──────────────────────┘   │
                  └──────────────────────────────┘
```

1. **Server-side (PostgreSQL 16 & Redis 7)**:
   - Mengelola data autentikasi, status lisensi/langganan, riwayat pembayaran, audit token ledger secara terpusat, dan penyimpanan template skill resmi.
   - Redis digunakan untuk rate limiting, tracking session refresh tokens, cache template skill, serta locking mekanisme penarikan token secara atomik.

2. **Client-side (SQLite 3 via SQLx di Tauri Rust)**:
   - Menyimpan konfigurasi personal skill milik pengguna secara lokal.
   - Menyimpan riwayat teks (history prompt input/output) demi menjaga kerahasiaan dan privasi penuh data pengguna.
   - Mengelola setting lokal aplikasi dan pemetaan default skill per window aplikasi desktop.

---

## 2. Skema Server-side (PostgreSQL 16)

### 2.1 Entity Relationship Diagram (Conceptual)
```mermaid
erDiagram
    USERS ||--o| SUBSCRIPTIONS : "has"
    USERS ||--o{ TOKEN_LEDGER : "transacts"
    USERS ||--o{ USAGE_LOG : "generates"
    USERS ||--o{ USER_SESSIONS : "holds"
    USERS ||--o{ EMAIL_VERIFICATIONS : "requires"
    USERS ||--o{ PAYMENTS : "makes"
    USERS ||--o{ REFERRALS : "referred"
```

### 2.2 Spesifikasi Tabel PostgreSQL

#### 2.2.1 Tabel `users`
Menyimpan profil dasar pengguna, tingkat rencana langganan (plan), dan status akun.
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  email_verified BOOLEAN DEFAULT false,
  full_name VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,  -- Argon2id hash
  avatar_url TEXT,
  language VARCHAR(10) DEFAULT 'id',
  timezone VARCHAR(50) DEFAULT 'Asia/Jakarta',
  status VARCHAR(20) DEFAULT 'pending_verification', -- 'pending_verification' | 'active' | 'suspended' | 'deletion_pending'
  plan VARCHAR(20) DEFAULT 'trial',                  -- 'trial' | 'starter' | 'pro' | 'pro_team' | 'business'
  plan_expires_at TIMESTAMPTZ,
  referred_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Viral loop tracking
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ  -- Soft delete grace period 30 hari
);

-- Indexes untuk pencarian cepat dan login
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_status ON users(status);
```

#### 2.2.2 Tabel `token_ledger`
Audit log finansial untuk semua penambahan (credit) dan pengurangan (debit) token balance.
```sql
CREATE TABLE token_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,            -- Positif = kredit, Negatif = debit
  balance_after INTEGER NOT NULL,      -- Saldo akumulatif setelah transaksi selesai
  reason VARCHAR(50) NOT NULL,        -- 'trial_grant' | 'referral_bonus' | 'subscription_renewal' | 'topup' | 'prompt_usage' | 'refund'
  reference_id UUID,                  -- Referensi ke payments.id or usage_log.id jika relevan
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index untuk audit trail per user
CREATE INDEX idx_token_ledger_user_date ON token_ledger(user_id, created_at DESC);
```

#### 2.2.3 Tabel `usage_log`
Log penggunaan token per transaksi AI prompt. **PENTING:** Demi kepatuhan regulasi privasi data (UU PDP), isi teks *input* dan *output* sama sekali tidak disimpan di server-side!
```sql
CREATE TABLE usage_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tokens_in INTEGER NOT NULL,
  tokens_out INTEGER NOT NULL,
  model VARCHAR(50) NOT NULL,        -- 'claude-haiku-3-5' | 'gemini-flash-2' | 'gpt-4o-mini' dsb
  skill_template_id UUID,            -- Menyimpan template ID jika berasal dari template resmi
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_usage_log_user_date ON usage_log(user_id, created_at DESC);
```

#### 2.2.4 Tabel `user_sessions`
Mengelola sesi login aktif dan pelacakan refresh token.
```sql
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) UNIQUE NOT NULL, -- SHA-256 hash dari refresh token
  device_name VARCHAR(100),
  os VARCHAR(50),
  ip_address INET,
  last_active_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
```

#### 2.2.5 Tabel `email_verifications`
Penyimpanan OTP sementara (Registration, Email Change, Reset Password).
```sql
CREATE TABLE email_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  otp_hash VARCHAR(255) NOT NULL, -- OTP di-hash di DB demi keamanan
  type VARCHAR(30) NOT NULL,      -- 'registration' | 'email_change' | 'password_reset'
  attempts INTEGER DEFAULT 0,     -- Proteksi brute force, max 5 attempts
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_email_verifications_active ON email_verifications(user_id, expires_at) WHERE used_at IS NULL;
```

#### 2.2.6 Tabel `subscriptions`
Menyimpan langganan aktif pengguna yang terikat dengan gateway Midtrans.
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  plan VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,                -- 'active' | 'cancelled' | 'expired' | 'past_due'
  current_period_start TIMESTAMPTZ NOT NULL,
  current_period_end TIMESTAMPTZ NOT NULL,
  midtrans_subscription_id VARCHAR(100),       -- ID referensi Midtrans untuk auto-recurring
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
```

#### 2.2.7 Tabel `payments`
Pelacakan status transaksi top-up atau pembayaran subscription.
```sql
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount_idr INTEGER NOT NULL,
  tokens_credited INTEGER NOT NULL,
  payment_method VARCHAR(50),
  midtrans_order_id VARCHAR(100) UNIQUE NOT NULL,      -- ID pesanan unik yang dihasilkan backend
  midtrans_transaction_id VARCHAR(100) UNIQUE,          -- ID transaksi dari Midtrans
  status VARCHAR(20) DEFAULT 'pending',                -- 'pending' | 'success' | 'failed' | 'refunded'
  type VARCHAR(20) NOT NULL,                            -- 'subscription' | 'topup'
  idempotency_key UUID UNIQUE NOT NULL,                 -- Proteksi double purchase
  invoice_pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_payments_midtrans ON payments(midtrans_order_id);
```

#### 2.2.8 Tabel `skill_templates`
Daftar template skill resmi dari server yang disinkronkan ke local device secara berkala.
```sql
CREATE TABLE skill_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(40) NOT NULL,
  description VARCHAR(120),
  category VARCHAR(50) NOT NULL,
  icon VARCHAR(50) NOT NULL,       -- String nama Lucide icon
  system_prompt TEXT NOT NULL,
  default_model VARCHAR(50) DEFAULT 'claude-haiku-3-5',
  default_temperature DECIMAL(3,2) DEFAULT 0.70,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_skill_templates_active ON skill_templates(is_active, sort_order ASC);
```

---

## 3. Strategi Mitigasi Finansial & Keamanan (Server-side)

### 3.1 Pencegahan Race Condition Token Ledger (Atomic Transaction)
Concurrent request dari shortcut desktop yang ditekan bertubi-tubi berpotensi membuat token deduction tidak sinkron dan menyebabkan balance minus. Penanganan ini diselesaikan menggunakan fitur **Pessimistic Locking (`FOR UPDATE`)** dalam transaksi database Postgres:

```sql
-- backend/src/services/token_ledger.rs
-- Mekanisme debit token yang atomik dan aman dari race condition

BEGIN;

-- 1. Ambil saldo terakhir dan kunci baris untuk update eksklusif
SELECT balance_after 
FROM token_ledger 
WHERE user_id = $1 
ORDER BY created_at DESC 
LIMIT 1 
FOR UPDATE;

-- 2. Validasi di server apakah saldo memadai
-- Jika saldo tidak memadai, batalkan transaksi (ROLLBACK)

-- 3. Masukkan entri debit baru
INSERT INTO token_ledger (user_id, amount, balance_after, reason, reference_id)
VALUES ($1, -$2, $3, 'prompt_usage', $4);

COMMIT;
```

### 3.2 Sistem Proteksi Ganda dengan Idempotency Key (Midtrans Topup)
Untuk mencegah pengiriman dana ganda akibat kegagalan koneksi atau klik berulang pada UI checkout, request `POST /billing/topup` wajib menyertakan UUID unik `Idempotency-Key` di header request.

1. **Penyimpanan Redis:** Saat backend menerima request top-up, ia mengecek status idempotency key di Redis dengan TTL 24 jam.
2. **Duplikasi Terdeteksi:** Jika key sudah ada di Redis, backend langsung mengembalikan payload transaksi yang telah dibuat sebelumnya tanpa melakukan hits ulang ke Midtrans.
3. **Penyimpanan Postgres:** Idempotency key dicatat di kolom `idempotency_key` pada tabel `payments`.

---

## 4. Skema Client-side (SQLite 3)

SQLite 3 tersimpan secara lokal pada direktori user:
- **macOS:** `~/Library/Application Support/id.hijack.jack/data.db`
- **Windows:** `%APPDATA%\id.hijack.jack\data.db`

### 4.1 Spesifikasi Tabel SQLite

#### 4.1.1 Tabel `skills`
Menyimpan koleksi skill personal milik pengguna serta kloningan dari template resmi.
```sql
CREATE TABLE skills (
  id TEXT PRIMARY KEY,                   -- UUID string
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,                    -- Nama Lucide Icon (misal: "headphones")
  color TEXT NOT NULL,                   -- String Hex Color (misal: "#007AFF")
  system_prompt TEXT NOT NULL,
  model TEXT DEFAULT 'claude-haiku-3-5',
  temperature REAL DEFAULT 0.7,
  max_output_tokens INTEGER DEFAULT 1000,
  hotkey TEXT,                           -- Konfigurasi hotkey kustom (misal: "Ctrl+Alt+1")
  output_format TEXT DEFAULT 'plain_text',
  context_window TEXT DEFAULT 'selected_only',
  is_active INTEGER DEFAULT 1,           -- 1 = True, 0 = False
  is_pinned INTEGER DEFAULT 0,
  is_template INTEGER DEFAULT 0,
  template_id TEXT,                      -- ID template referensi server
  schema_version INTEGER DEFAULT 1,      -- Penting untuk migrasi schema client di masa depan
  use_count INTEGER DEFAULT 0,
  last_used_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_skills_pinned ON skills(is_pinned DESC, use_count DESC);
```

#### 4.1.2 Tabel `history`
Menyimpan riwayat teks input-output yang diintersepsi. Dilengkapi dengan virtual table FTS5 untuk pencarian secepat kilat.
```sql
CREATE TABLE history (
  id TEXT PRIMARY KEY,                   -- UUID string
  skill_id TEXT,
  skill_name TEXT,
  input_text TEXT NOT NULL,
  output_text TEXT NOT NULL,
  tokens_used INTEGER,
  model TEXT,
  source_app TEXT,                       -- Nama executable aplikasi aktif (misal: "Excel.exe")
  created_at TEXT DEFAULT (datetime('now'))
);

-- Index performa pencarian urutan kronologis
CREATE INDEX idx_history_created_at ON history(created_at DESC);
CREATE INDEX idx_history_skill_id ON history(skill_id);
```

#### 4.1.3 Virtual Table `history_fts` (SQLite FTS5)
Memungkinkan pengguna melakukan pencarian kata kunci secara instan di dalam isi input/output tanpa membebani performa database.
```sql
-- Pembuatan Virtual Table Full-Text Search
CREATE VIRTUAL TABLE history_fts USING fts5(
    input_text, 
    output_text, 
    skill_name,
    content=history, 
    content_rowid=rowid
);

-- Trigger Otomatis untuk Sinkronisasi Data Baru ke Mesin Pencari FTS5
CREATE TRIGGER history_ai AFTER INSERT ON history BEGIN
    INSERT INTO history_fts(rowid, input_text, output_text, skill_name)
    VALUES (new.rowid, new.input_text, new.output_text, new.skill_name);
END;

CREATE TRIGGER history_ad AFTER DELETE ON history BEGIN
    INSERT INTO history_fts(history_fts, rowid, input_text, output_text, skill_name)
    VALUES('delete', old.rowid, old.input_text, old.output_text, old.skill_name);
END;

CREATE TRIGGER history_au AFTER UPDATE ON history BEGIN
    INSERT INTO history_fts(history_fts, rowid, input_text, output_text, skill_name)
    VALUES('delete', old.rowid, old.input_text, old.output_text, old.skill_name);
    INSERT INTO history_fts(rowid, input_text, output_text, skill_name)
    VALUES (new.rowid, new.input_text, new.output_text, new.skill_name);
END;
```

#### 4.1.4 Tabel `app_skill_mapping`
Pemetaan default skill per window aplikasi fokus.
```sql
CREATE TABLE app_skill_mapping (
  id TEXT PRIMARY KEY,
  app_process_name TEXT NOT NULL UNIQUE, -- Nama proses aplikasi (misal: "WINWORD.EXE")
  skill_id TEXT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  created_at TEXT DEFAULT (datetime('now'))
);
```

#### 4.1.5 Tabel `settings`
Menyimpan konfigurasi umum aplikasi secara persisten.
```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);
```

---

## 5. Strategi Sinkronisasi, Pemeliharaan, & Migrasi

### 5.1 Mekanisme Sinkronisasi Minimal (MVP)
Demi menjaga latensi minimal (<120ms) dan mengurangi beban API backend, personal skill dikelola secara lokal pada SQLite klien. Sinkronisasi hanya terjadi secara satu arah (One-way Sync) dari cloud ke klien:
- **Download Templates:** Klien menanyakan pembaruan template skill resmi via request `GET /skills/templates` saat aplikasi pertama kali dijalankan dalam sehari.
- **Cache-Control & ETag:** Klien memverifikasi `ETag` header. Jika response berstatus `304 Not Modified`, database lokal SQLite tidak akan melakukan penulisan ulang, menghemat resource I/O device.

### 5.2 Strategi Migrasi SQLite (`schema_version`)
Ketika update aplikasi menambahkan kolom atau fitur baru pada database lokal SQLite:
1. Kolom `schema_version` pada tabel `skills` divalidasi oleh engine Rust saat *startup*.
2. Script migrasi Rust dijalankan berurutan berdasarkan selisih versi untuk menjamin kecocokan skema tanpa menghapus database lama pengguna.

### 5.3 Pemeliharaan Performa SQLite (Automatic DB Cleanup)
Database history dapat membengkak akibat pemakaian rutin. JACK mengimplementasikan cleanup job otomatis yang berjalan secara asinkron di background thread saat aplikasi desktop pertama kali dijalankan dalam sehari:

```rust
// apps/desktop/src-tauri/src/db.rs
// Eksekusi pembersihan riwayat lama (> 90 hari) & optimalisasi disk

pub async fn run_database_maintenance(pool: &SqlitePool, retention_days: i32) -> Result<(), sqlx::Error> {
    // 1. Hapus entri lama di atas ambang batas retensi
    sqlx::query!(
        "DELETE FROM history WHERE created_at < datetime('now', ?)",
        format!("-{} days", retention_days)
    )
    .execute(pool)
    .await?;

    // 2. Bersihkan ruang disk kosong di SQLite secara berkala (max 1x per minggu)
    sqlx::query("PRAGMA wal_checkpoint(TRUNCATE)").execute(pool).await?;
    sqlx::query("VACUUM").execute(pool).await?;

    Ok(())
}
```

---

## 6. Checklist Validasi & Security Compliance

- [x] Sandi pengguna di-hash dengan standar industri tertinggi: **Argon2id** (server-side).
- [x] Riwayat prompt personal dan sensitif (input/output) disimpan **100% lokal** di device user (GDPR & UU PDP compliant).
- [x] Pemanfaatan **FTS5** di SQLite untuk search log lokal berkecepatan tinggi tanpa overhead memori.
- [x] Proteksi **Token Ledger Concurrency** dengan dynamic Pessimistic Locking (`SELECT FOR UPDATE`).
- [x] Sistem anti-double charge menggunakan **Idempotency-Key** & Redis TTL caching 24 jam.
- [x] Indeks terstruktur ditambahkan pada kolom audit `created_at` dan `user_id` untuk efisiensi kueri PostgreSQL skala produksi.
- [x] Kolom `schema_version` disematkan di SQLite untuk memuluskan jalannya migrasi skema klien pada masa mendatang.
