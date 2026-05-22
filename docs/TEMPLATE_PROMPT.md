# JACK — GENERATOR PROMPT TEMPLATES (TEMPLATE_PROMPT.md)

**Version:** 1.0.0  
**Status:** Approved  
**Last Updated:** 2026-05-22  
**Classification:** Internal — Confidential

---

## 1. Pendahuluan

Dokumen ini berisi kumpulan **Template Prompt Rekayasa Kode (Code Engineering Prompts)** yang dirancang khusus untuk memandu AI coding assistant (atau developer) dalam mengimplementasikan basis kode proyek JACK. Setiap prompt mengacu pada standar teknis, arsitektur, database, dan visualisasi yang telah ditetapkan pada seluruh dokumen spesifikasi di `/docs`.

Setiap bagian di bawah ini merupakan prompt mandiri yang siap disalin dan dikirim langsung ke model AI berkapasitas coding tinggi (seperti Claude 3.5 Sonnet atau Gemini 1.5/2.0 Pro) untuk menghasilkan kode yang matang, fungsional, dan bebas bug.

---

## 2. Kumpulan Prompt Generator Berdasarkan Task pengerjaan

---

### PROMPT 1: Inisialisasi Tauri 2.0 & Multi-Window Architecture (Task 1)

```text
Subjek: Implementasi Konfigurasi Tauri 2.0 & Multi-Window Setup

Tolong buatkan kode inisialisasi aplikasi desktop Tauri 2.0 menggunakan bahasa Rust dan file konfigurasi `tauri.conf.json`. Kode harus mengimplementasikan arsitektur Multi-Window JACK sesuai spesifikasi berikut:

1. Buat file `tauri.conf.json` yang mendefinisikan tiga jendela (windows):
   - Jendela 1 ("main"): Jendela aplikasi utama untuk dashboard (Skills, History, Settings). Default hidden, minWidth: 800, minHeight: 600.
   - Jendela 2 ("hud"): Selector menu skill kecil borderless di posisi kursor. "decorations": false, "transparent": true, "visible": false, "resizable": false.
   - Jendela 3 ("processing-pill"): Loading indicator melayang. "alwaysOnTop": true, "decorations": false, "transparent": true, "visible": false, "skipTaskbar": true.
   - Sertakan batasan Content Security Policy (CSP) ketat pada properti "security" sesuai aturan: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.hijack.id; connect-src https://api.hijack.id".

2. Buat file Rust `main.rs` dan `tray.rs` untuk setup:
   - Inisialisasi system tray icon dengan tiga states: Aktif, Sedang Memproses (Loading), dan Luring/Warning (menampilkan warning dot kuning).
   - Menu Tray: "Tampilkan Dashboard", "Mode Luring (Status)", dan "Keluar".
   - Setup global-hotkey listener untuk shortcut `Ctrl+Alt+J` yang memicu pemanggilan Jendela "hud" ke posisi kursor pengguna saat ini.
   - Sertakan modul asinkron tokio runtime untuk inisialisasi.

Tulis kode Rust yang bersih, modular, dan tangguh terhadap error handling.
```

---

### PROMPT 2: Core Interception Loop - Rust Polling & Keyboard Injection (Task 2)

```text
Subjek: Implementasi Core Loop Intersepsi Teks Asinkron di Rust

Tolong implementasikan modul Rust untuk menangani alur intersepsi teks terpilih (selected text) dan injeksi teks hasil pemrosesan AI menggunakan pustaka `arboard` (akses clipboard) dan `enigo` (simulasi keyboard) tanpa menggunakan sleep delay statis yang memicu race condition OS:

1. Buat fungsi polling asinkron `wait_for_clipboard_change(clipboard: &mut Clipboard, previous_content: &str, timeout_ms: u64) -> Option<String>`:
   - Fungsi harus melakukan sleep berkala asinkron menggunakan `tokio::time::sleep` setiap 20ms.
   - Periksa apakah isi clipboard berubah dari `previous_content` dan tidak kosong.
   - Batalkan operasi dan kembalikan `None` jika durasi polling melebihi `timeout_ms` (default: 500ms).

2. Buat handler utama asinkron `fn on_hotkey_fired(skill_id: Uuid)`:
   - Langkah 1: Simpan isi teks clipboard pengguna saat ini (`previous_clipboard`).
   - Langkah 2: Simulasikan penekanan keyboard virtual `Ctrl+C` untuk menyalin teks terpilih.
   - Langkah 3: Panggil fungsi `wait_for_clipboard_change` untuk mengambil teks baru hasil salinan.
   - Langkah 4: Tampilkan jendela popup melayang "processing-pill" jika teks terdeteksi, atau tampilkan toast error jika timeout.
   - Langkah 5: Kirim payload selected text ke API backend secara streaming.
   - Langkah 6: Tulis teks hasil pemrosesan dari backend ke clipboard.
   - Langkah 7: Simulasikan penekanan keyboard virtual `Ctrl+V` untuk injeksi teks langsung di aplikasi target.
   - Langkah 8: Tunggu delay aman 500ms, lalu pulihkan (`restore`) konten clipboard awal (`previous_clipboard`) untuk mematuhi privasi pengguna.

Tulis kode Rust asinkron menggunakan framework Tauri State manager untuk menyimpan reference clipboard global secara thread-safe (`Arc<Mutex<Clipboard>>`).
```

---

### PROMPT 3: Server Axum & Concurrency-Safe Token Ledger (Task 3)

```text
Subjek: Implementasi Backend Axum & Concurrency-Safe Token Transaction

Buatlah server API backend menggunakan bahasa Rust dengan framework **Axum v0.7** dan database **PostgreSQL 16 via SQLx**. API ini harus mengelola data pengguna, kuota saldo token, dan transaksi finansial top-up secara aman dari race condition:

1. Implementasikan transaksi pemotongan saldo token pada modul Rust `token_ledger.rs` secara atomik:
   - Gunakan blok transaksi database (`BEGIN...COMMIT`).
   - Gunakan query pessimistic locking Postgres `SELECT balance_after FROM token_ledger WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1 FOR UPDATE` untuk mengunci baris ledger pengguna secara eksklusif.
   - Lakukan perhitungan saldo baru di server secara thread-safe. Jika saldo mencukupi, masukkan entri baris baru berupa angka negatif ke tabel `token_ledger` (debit). Jika tidak mencukupi, rollback transaksi secara aman dan kembalikan error "Saldo token habis".

2. Buat endpoint billing topup `POST /api/v1/billing/topup` dengan perlindungan Idempotency Key:
   - Periksa header `Idempotency-Key` bertipe UUID v4.
   - Cek status idempotensi di Redis dengan TTL 24 jam. Jika key sudah ada di Redis, langsung kembalikan payload transaksi yang pernah dibuat sebelumnya tanpa hits ulang ke payment gateway Midtrans.
   - Jika key belum ada, buat order ID pembayaran baru, simpan ke Postgres, set key di Redis, dan kembalikan url pembayaran Midtrans Snap.

Tulis kode Axum yang bersih dengan struktur folder modular (controllers, services, models) serta integrasi connection pool database PostgreSQL (`PgPool`).
```

---

### PROMPT 4: AI Streaming Router & SSE Fallback Mechanics (Task 4)

```text
Subjek: Implementasi AI Proxy Streaming Router dengan SSE Fallback

Tolong buatkan kode Rust asinkron untuk modul **AI Router Engine** pada backend Axum yang mem-proxy request prompt dari klien menuju AI Provider (Anthropic, Gemini, OpenAI) secara streaming menggunakan **Server-Sent Events (SSE)**:

1. Implementasikan skema toleransi kesalahan (Failover Hierarchy) dengan alur:
   - **Primary Model:** Kirim request ke `claude-haiku-3-5`.
   - **Mekanisme Retry:** Jika koneksi API Anthropic gagal (status 5xx atau rate limit), lakukan retry 1× dengan exponential backoff.
   - **Mekanisme Fallback:** Jika retry gagal, alihkan request secara otomatis ke model cadangan `gemini-flash-2` (Fallback). Jika Gemini gagal, alihkan ke model darurat `gpt-4o-mini` (Last-resort).

2. Implementasikan format stream SSE ke klien:
   - Sebelum melakukan failover ke model fallback, backend wajib mengirimkan frame event bertipe `info` ke stream klien dengan format JSON: `event: info\ndata: {"type":"info","message":"Beralih ke model cadangan..."}\n\n` agar UI desktop user dapat mendeteksinya.
   - Kirimkan token teks parsial menggunakan format event `chunk`: `event: chunk\ndata: {"type":"chunk","content":"..."}\n\n`.
   - Kirimkan event penutup `done` yang berisi total token habis dan sisa saldo token user dari ledger: `event: done\ndata: {"type":"done","tokens_in":54,"tokens_out":102,"remaining_balance":49844}\n\n`.

Gunakan HTTP Client library `reqwest` secara asinkron dengan penanganan stream byte parsial (*bytes stream*).
```

---

### PROMPT 5: Frontend React (Apple HIG & Grid Skills Navigasi Keyboard) (Task 5)

```text
Subjek: Implementasi React UI Grid Skills dengan Navigasi Keyboard & Apple HIG Theme

Tolong buatkan komponen frontend React 18 menggunakan TypeScript, Tailwind CSS, dan Lucide Icons untuk menu manajemen **Skills Grid** dan **HUD Selector**. Desain harus meniru estetika premium Apple HIG (Human Interface Guidelines) dengan skema eksklusif Dark Mode (Dark Mode Only):

1. Buat layout UI dengan tema Apple Dark Mode:
   - Gunakan warna latar gelap premium (misal: `#1C1C1E` untuk card, `#0A0A0C` untuk background utama, aksen biru terang `#0A84FF`).
   - Implementasikan efek glassmorphism tipis pada header dan panel melayang (`backdrop-blur-md bg-white/5 border border-white/10`).
   - Gunakan font SF Pro atau Roboto dengan visual angka monospace (`font-feature-settings: "tnum"`) khusus untuk token balance display.
   - Terapkan kebijakan kursor global: `cursor: default` untuk seluruh halaman layout, dan pointer `cursor: pointer` HANYA untuk external web links.

2. Komponen `GridSkill.tsx` (Daftar Skill):
   - Render daftar skill menggunakan ikon Lucide yang diletakkan di dalam container berwarna Hex kontras (bukan menggunakan emoji mentah).
   - Implementasikan **navigasi keyboard 2D** penuh pada grid skill:
     * Tombol `Tab`: Berpindah fokus kartu ke kanan/bawah.
     * Tombol `Arrow Up/Down/Left/Right`: Berpindah fokus antar kartu dalam tata letak 2D Grid.
     * Tombol `Enter` atau `Space`: Membuka panel detail/edit skill terpilih.
     * Tombol huruf `E` (saat kartu fokus): Memicu aksi edit skill secara instan.

Gunakan zustand untuk mengelola state fokus kartu saat ini dan framer-motion untuk memberikan efek animasi transisi hover spring yang halus.
```

---

### PROMPT 6: SQLite Local Storage, FTS5 Search & DB Maintenance (Task 6)

```text
Subjek: Setup SQLite, FTS5 Virtual Table, Triggers, & Cleanup di Rust/Tauri

Tolong implementasikan setup database lokal SQLite klien menggunakan pustaka Rust `sqlx` untuk menyimpan riwayat text prompt (history) dan pengelolaan skill pribadi pengguna:

1. Rancang skema migrasi tabel SQLite:
   - Tabel `skills` (id TEXT PK, name TEXT, system_prompt TEXT, model TEXT, temperature REAL, schema_version INTEGER DEFAULT 1, dll).
   - Tabel `history` (id TEXT PK, skill_id TEXT, input_text TEXT, output_text TEXT, tokens_used INTEGER, created_at TEXT).

2. Implementasikan mesin pencari secepat kilat **SQLite FTS5 (Full-Text Search)**:
   - Buat virtual table pencarian: `CREATE VIRTUAL TABLE history_fts USING fts5(input_text, output_text, skill_name, content=history, content_rowid=rowid)`.
   - Buat Trigger database otomatis (`history_ai`, `history_ad`, `history_au`) untuk memperbarui data index di tabel virtual `history_fts` secara real-time setiap kali tabel `history` melakukan aksi `INSERT`, `DELETE`, atau `UPDATE`.

3. Buat skrip Rust pemeliharaan database (`db_maintenance.rs`):
   - Fungsi asinkron `run_database_maintenance(pool: &SqlitePool, retention_days: i32)` yang berjalan di background thread saat startup aplikasi.
   - Hapus riwayat history lama yang berumur lebih dari `retention_days` (default: 90 hari) dengan query: `DELETE FROM history WHERE created_at < datetime('now', '-90 days')`.
   - Jalankan optimalisasi disk SQLite: `PRAGMA wal_checkpoint(TRUNCATE)` dan query `VACUUM` untuk memperkecil ukuran file basis data lokal.

Tulis kode Rust dengan manajemen database SQLx yang rapi dan terisolasi dari proses aplikasi utama.
```

---

## 3. Langkah Rekomendasi Pengerjaan Repositori

Untuk mengonstruksi aplikasi ini menggunakan generator prompt di atas, developer disarankan mengikuti alur kerja sekuensial berikut untuk meminimalkan error integrasi:

```
┌──────────────────────────────┐
│  1. Jalankan PROMPT 1 & 5    │ ➔ Inisialisasi struktur Tauri & Frontend React UI
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│  2. Jalankan PROMPT 6        │ ➔ Bangun SQLite engine, migrasi FTS5 lokal klien
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│  3. Jalankan PROMPT 2        │ ➔ Koneksikan polling clipboard dan intercept shortcut
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│  4. Jalankan PROMPT 3        │ ➔ Bangun web server backend Axum & skema token ledger
└──────────────┬───────────────┘
               │
               ▼
┌──────────────────────────────┐
│  5. Jalankan PROMPT 4        │ ➔ Selesaikan routing proxy streaming AI & failover SSE
└──────────────────────────────┘
```

Dengan mengikuti panduan prompt dan urutan pengerjaan di atas, tim pengembang akan mampu merakit keseluruhan modul aplikasi JACK menjadi satu ekosistem production-ready yang solid dan berkinerja tinggi!
