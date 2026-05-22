# JACK — TECHNICAL SYSTEM ARCHITECTURE (TECH_SYSTEM.md)

**Version:** 1.0.0  
**Status:** Approved  
**Last Updated:** 2026-05-22  
**Classification:** Internal — Confidential

---

## 1. Topologi & Stack Teknologi Sistem

Sistem JACK terdiri dari aplikasi desktop multi-platform (Windows & macOS) dan server backend terdistribusi yang dioptimalkan untuk latensi rendah di wilayah Indonesia.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                  USER DEVICE                                     │
│                                                                                  │
│   ┌────────────────────────────────────────────────────────────────────────┐     │
│   │                         JACK DESKTOP CLIENT                            │     │
│   │                                                                        │     │
│   │   ┌───────────────────────────┐           ┌────────────────────────┐   │     │
│   │   │     Tauri WebView         │           │   Tauri Core (Rust)    │   │     │
│   │   │                           │           │                        │   │     │
│   │   │  - React 18 & TS          │  IPC via  │  - global-hotkey (0.5) │   │     │
│   │   │  - Tailwind CSS 3         │◄─────────►│  - arboard (3.0)       │   │     │
│   │   │  - Framer Motion 11       │  Commands │  - enigo (0.2)         │   │     │
│   │   │  - Zustand & React-Query  │           │  - sqlx (SQLite 3)     │   │     │
│   │   └───────────────────────────┘           └───────────┬────────────┘   │     │
│   └───────────────────────────────────────────────────────┼────────────────┘     │
│                                                           │                      │
└───────────────────────────────────────────────────────────┼──────────────────────┘
                                                            │
                                                            │ HTTPS (TLS 1.3)
                                                            │ Server-Sent Events (SSE)
                                                            ▼
┌──────────────────────────────────────────────────────────────────────────────────┐
│                                  CLOUD BACKEND                                   │
│                                                                                  │
│   ┌───────────────────────────┐               ┌────────────────────────┐         │
│   │        Reverse Proxy      │               │   Axum Server (Rust)   │         │
│   │                           │  Proxy Pass   │                        │         │
│   │   - Nginx (HTTPS, TLS)    │◄─────────────►│  - axum (0.7)          │         │
│   │   - Certbot Let's Encrypt │               │  - tokio runtime       │         │
│   └───────────────────────────┘               └───────────┬────────────┘         │
│                                                           │                      │
│                           ┌───────────────────────────────┴──────────────┐       │
│                           ▼                                              ▼       │
│               ┌───────────────────────┐                      ┌─────────────────┐ │
│               │     PostgreSQL 16     │                      │     Redis 7     │ │
│               │                       │                      │                 │ │
│               │ - ACID transactions   │                      │ - Session store │ │
│               │ - Token ledger audit  │                      │ - Rate limiter  │ │
│               └───────────────────────┘                      │ - Idempotency   │ │
│                                                              └─────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### 1.1 Desktop Client Stack
- **Runtime:** Tauri 2.0 (menyediakan wrapper OS native dengan konsumsi RAM sangat kecil <80MB).
- **Frontend Layer:** React 18, TypeScript, Tailwind CSS, Framer Motion (untuk animasi spring khas Apple HIG).
- **State & Data Layer:** Zustand (global UI state), TanStack Query (server caching), SQLx SQLite (local storage).
- **Native OS Interactions:**
  - `global-hotkey` crate: Mengambil input keyboard shortcut tingkat sistem tanpa memblokir input utama.
  - `arboard` crate: Akses read/write clipboard lintas platform (Windows & macOS).
  - `enigo` crate: Simulasi penekanan tombol keyboard tingkat rendah untuk intercept (`Ctrl+C`) dan injeksi teks (`Ctrl+V`).

### 1.2 Cloud Backend Stack
- **Runtime Framework:** Axum 0.7 & Tokio (Asynchronous Rust Runtime, menjamin throughput tinggi dengan konsumsi CPU minim).
- **Database:** PostgreSQL 16 (Primary ACID store) & Redis 7 (caching, sessions, rate limiting, distributed lock).
- **Integrasi Pihak Ketiga:**
  - **Midtrans API v2:** E-wallet (GoPay, OVO, DANA, QRIS) & VA untuk wilayah Indonesia.
  - **Resend.com:** Pengiriman OTP email transaksional dan automation campaign email re-engagement.
  - **AI Providers:** Anthropic Claude (Claude 3.5 Haiku, Claude 3.5 Sonnet), Google Gemini (Gemini 2.0 Flash/Pro), OpenAI (GPT-4o/mini).

---

## 2. Daur Hidup Intersepsi Teks & Injeksi (Core Loop)

Intersepsi teks pada JACK tidak menggunakan delay tidur statis (`thread::sleep`) yang sering menimbulkan *race condition* pada aplikasi berat, melainkan menggunakan algoritma **polling clipboard asinkron** dengan penanganan batas waktu (*timeout*).

### 2.1 Alur Logika Deteksi & Injeksi (Sequence Diagram)
```mermaid
sequenceDiagram
    autonumber
    actor User
    participant AppActive as Target Application
    participant ClientCore as JACK Client (Tauri/Rust)
    participant ServerAPI as JACK Backend (Axum)
    
    User->>AppActive: Memilih teks & tekan Ctrl+Alt+P
    ClientCore->>ClientCore: Membaca clipboard lama (previous_clipboard)
    ClientCore->>AppActive: Mengirim tombol virtual Ctrl+C
    
    loop Polling Clipboard (tiap 20ms, max 500ms)
        ClientCore->>ClientCore: Baca isi clipboard saat ini
        Note over ClientCore: Apakah clipboard berubah dari clipboard lama?
    end
    
    alt Timeout tercapai & Clipboard tidak berubah
        ClientCore-->>User: Tampilkan toast "Tidak ada teks yang dipilih"
    else Clipboard berhasil di-update
        ClientCore->>ClientCore: Ambil selected_text
        ClientCore->>ServerAPI: POST /api/v1/prompt (Streaming SSE)
        ServerAPI-->>ClientCore: Event `info` (jika terjadi fallback model)
        ServerAPI-->>ClientCore: Event `chunk` (Teks hasil AI parsial)
        ServerAPI-->>ClientCore: Event `done` (Selesai + sisa saldo token)
        ClientCore->>ClientCore: Tulis hasil AI ke clipboard
        ClientCore->>AppActive: Mengirim tombol virtual Ctrl+V
        ClientCore->>ClientCore: Restore previous_clipboard (setelah 500ms)
    end
```

### 2.2 Algoritma Rust Polling Clipboard
```rust
// apps/desktop/src-tauri/src/clipboard.rs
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
            // Evaluasi apakah konten clipboard berubah dan tidak kosong
            if current_content != previous_content && !current_content.trim().is_empty() {
                return Some(current_content);
            }
        }
        
        // Cek batasan waktu (timeout)
        if start_time.elapsed().as_millis() > timeout_ms as u128 {
            return None;
        }
    }
}
```

---

## 3. Arsitektur AI Provider & Fallback Model

Backend JACK bertindak sebagai **Smart Router** cerdas yang mem-proxy request AI guna mengontrol sisa kuota saldo token user, mencatat metrik penggunaan audit, serta menjamin keandalan sistem melalui mekanisme failover otomatis.

```
                     ┌──────────────────────────────┐
                     │     JACK CLIENT (DESKTOP)    │
                     └──────────────┬───────────────┘
                                    │
                                    │ Stream POST /prompt
                                    ▼
                     ┌──────────────────────────────┐
                     │     JACK BACKEND ROUTER      │
                     └──────────────┬───────────────┘
                                    │
                  ┌─────────────────┼─────────────────┐
                  │                 │ Failover (1x)   │ Failover (2x)
                  ▼ Primary         ▼                 ▼
          ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
          │ Anthropic API│  │  Google API  │  │  OpenAI API  │
          │ (Claude Haiku│  │ (Gemini Flash│  │(GPT-4o Mini) │
          └──────────────┘  └──────────────┘  └──────────────┘
```

### 3.1 Mekanisme Fallback Otomatis & Payload SSE `info`
Ketika upstream API (misalnya Anthropic) mengalami kegagalan akses (limitasi rate limit, server down, atau kehabisan kredit), router backend akan mengeksekusi transisi berikut secara transparan:
1. **Fallback Hierarchy:** `claude-haiku-3-5` (Primary) ➔ `gemini-flash-2` (Fallback setelah 1× gagal) ➔ `gpt-4o-mini` (Last-resort setelah 2× gagal).
2. **Pengiriman Event `info`:** Sebelum melakukan retry ke model fallback, backend akan menyisipkan frame event SSE bertipe `info` agar klien dapat memunculkan notifikasi ringan kepada user ("*Menggunakan model alternatif...*") tanpa membatalkan/mengganggu proses ketikan stream teks yang sedang berjalan.

### 3.2 Format Pesan Streaming SSE
```
event: info
data: {"type":"info","message":"Beralih ke model cadangan Gemini demi menjaga kelancaran ketikan."}

event: chunk
data: {"type":"chunk","content":"Hasil "}

event: chunk
data: {"type":"chunk","content":"terjemahan."}

event: done
data: {"type":"done","tokens_in":54,"tokens_out":102,"remaining_balance":49844}
```

---

## 4. Arsitektur Multi-Window Klien & Penempatan HUD

Aplikasi desktop JACK tidak berjalan di satu jendela monolitik, melainkan terbagi menjadi beberapa jendela native Tauri untuk menjaga efisiensi RAM dan interaksi interface yang responsif.

### 4.1 Windowing Strategy
1. **Main App (`label: "main"`):**
   - Area manajemen dashboard utama (Skills, History, Billing, Profile).
   - Ditampilkan hanya ketika diaktifkan via tray menu atau shortcut `Ctrl+Alt+O`.
2. **Floating HUD Selector (`label: "hud"`):**
   - Jendela popover kecil borderless yang menampilkan daftar 1–9 menu skill aktif.
   - Muncul secara instan di posisi kursor pengguna saat shortcut `Ctrl+Alt+J` ditekan.
3. **Processing Pill (`label: "processing-pill"`):**
   - Jendela kecil melayang melingkar di pojok layar yang menunjukkan aktivitas AI sedang mengetik.
   - Menggunakan konfigurasi Tauri `"alwaysOnTop": true` untuk memastikan animasi loading tetap terlihat di atas workspace software berat lainnya (seperti Microsoft Excel, Adobe Photoshop, atau AutoCAD).

### 4.2 Algoritma Penempatan Jendela HUD (Boundary Detection)
Mencegah terpotongnya tampilan jendela HUD saat kursor berada terlalu dekat dengan batas layar monitor (kanan/bawah):

```rust
// apps/desktop/src-tauri/src/hud.rs
// Menghitung koordinat posisi jendela HUD agar tidak terpotong tepi layar monitor

pub fn calculate_hud_position(
    cursor_x: i32,
    cursor_y: i32,
    screen_width: i32,
    screen_height: i32,
    hud_width: i32,
    hud_height: i32
) -> (i32, i32) {
    let padding = 12; // Jarak aman dari pinggir kursor dan layar
    
    // Asumsi awal: HUD diletakkan di sisi bawah kanan kursor
    let mut x = cursor_x + padding;
    let mut y = cursor_y + padding;
    
    // Boundary check kanan layar
    if x + hud_width > screen_width - padding {
        x = cursor_x - hud_width - padding; // Geser ke sebelah kiri kursor
    }
    
    // Boundary check bawah layar
    if y + hud_height > screen_height - padding {
        y = cursor_y - hud_height - padding; // Geser ke sisi atas kursor
    }
    
    // Proteksi batas minimum koordinat agar tidak bernilai negatif
    (x.max(padding), y.max(padding))
}
```

---

## 5. Protokol Keamanan & Perlindungan Data Pengguna

Sebagai aplikasi yang mengintersepsi isi teks sistem operasi, JACK menerapkan standar keamanan ketat untuk menjamin kepercayaan pengguna.

### 5.1 Content Security Policy (CSP) untuk Jendela WebView
Mencegah eksekusi script berbahaya (*Cross-Site Scripting*) dari isi prompt kustom yang di-load dari SQLite:
```json
// tauri.conf.json
{
  "security": {
    "csp": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.hijack.id; connect-src https://api.hijack.id"
  }
}
```
*Catatan tambahan: Klien selalu mengeksekusi sanitasi menggunakan HTML escaping native sebelum merender data ke layout UI.*

### 5.2 Manajemen Kredensial & Penyimpanan Token Keamanan
- Kredensial sensitif pengguna seperti JWT access token dan refresh token **TIDAK PERNAH** disimpan di dalam file plaintext lokal atau `localStorage` browser WebView.
- JACK memanfaatkan integrasi crate `keyring` Rust untuk menyimpan data kredensial langsung pada sistem vault bawaan OS:
  - **macOS:** Apple Keychain Service.
  - **Windows:** Windows Credential Manager.

### 5.3 Privasi Data Clipboard (Clipboard Sanitizer)
Untuk menjaga keamanan data login, password generator, atau teks sensitif yang sempat tersalin oleh user:
1. Setelah JACK selesai melakukan injeksi teks AI (`Ctrl+V`), ia menunggu durasi aman selama 5 detik.
2. Secara otomatis, background thread klien akan menghapus konten hasil AI tersebut dari memory clipboard sistem dan mengembalikan (*restore*) data teks orisinal yang disalin oleh user sebelum JACK diaktifkan.

---

## 6. Pipeline CI/CD & Auto-Updater Sistem

JACK mengotomatiskan siklus perilisan versi aplikasi klien melalui infrastruktur GitHub Actions untuk cross-compilation OS universal.

```
             ┌────────────────────────────────────────────────────────┐
             │                  GITHUB ACTIONS CI                     │
             └──────────────────────────┬─────────────────────────────┘
                                        │
                  ┌─────────────────────┴─────────────────────┐
                  ▼                                           ▼
      ┌───────────────────────┐                   ┌───────────────────────┐
      │  Windows Build Runner │                   │   macOS Build Runner  │
      │                       │                   │                       │
      │ - Compile Rust Target │                   │ - Compile Universal   │
      │ - Build MSI Installer │                   │   arm64 + x86_64 dmg  │
      │ - Portable Exe        │                   │ - Apple Notarization  │
      └───────────┬───────────┘                   └───────────┬───────────┘
                  │                                           │
                  └─────────────────────┬─────────────────────┘
                                        │
                                        ▼ Upload Releases
             ┌────────────────────────────────────────────────────────┐
             │                 RELEASES STORAGE (CDN)                 │
             │             - updater.json (Version Manifest)          │
             │             - installer binary artifacts               │
             └────────────────────────────────────────────────────────┘
```

### 6.1 Proses Auto-Updater Klien
1. Klien mengirim cek update ke manifest URL `https://releases.hijack.id/updater.json` saat startup.
2. File manifest berisi informasi versi terbaru, signature keamanan public key, dan URL download:
   ```json
   {
     "version": "1.1.0",
     "pub_date": "2026-05-22T12:00:00Z",
     "platforms": {
       "windows-x86_64": {
         "signature": "dW5pcXVlLXNpZ25hdHVyZS1mb3Itc2VjdXJpdHk=",
         "url": "https://releases.hijack.id/jack_1.1.0_x64.msi"
       }
     }
   }
   ```
3. Jika update tersedia, klien mengunduh secara asinkron di latar belakang (*background download*), melakukan verifikasi integritas tanda tangan digital (signature), dan memunculkan pop-up instruksi bagi pengguna untuk me-restart aplikasi untuk menerapkan pembaruan versi secara instan.

### 6.2 Deteksi Luring (Offline Handling & Checkups)
- Klien memantau integritas jaringan dengan melakukan health check berkala (`ping GET /health`) ke server backend setiap 30 detik.
- Apabila koneksi terputus, status icon sistem tray langsung berubah menjadi luring dengan penambahan dot kuning, dan UI mematikan pengiriman request. Jika hotkey ditekan saat offline, klien langsung memicu toast notifikasi "*Anda sedang luring*" secara instan tanpa membebani sistem menunggu *timeout* jaringan yang lama.
