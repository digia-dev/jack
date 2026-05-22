# JACK — SYSTEM RULES & DEVELOPMENT LAWS (RULES.md)

**Version:** 1.0.0  
**Status:** ALWAYS ON  
**Last Updated:** 2026-05-22  
**Classification:** Development Constraint — Strict Law

---

> [!IMPORTANT]
> **DOKUMEN INI ADALAH HUKUM MUTLAK PROYEK (DEVELOPMENT LAWS).**  
> Setiap AI coding assistant, developer, arsitek, atau agen otomatis yang memodifikasi basis kode JACK **WAJIB** mematuhi dan tidak boleh melanggar aturan-aturan di bawah ini dalam situasi apa pun.

---

## 1. Hukum Visual & Tata Desain (Design System Laws)

- **Hukum 1.1: Eksklusif Dark Mode (Dark Mode Only)**  
  Aplikasi hanya mendukung tampilan tema gelap (*Dark Mode*). Jangan buat, tawarkan, atau sisipkan komponen *Light Mode* atau pemilih tema *System* pada UI.

- **Hukum 1.2: Kebijakan Kursor Global (Strict Cursor Policy)**  
  - Seluruh elemen aplikasi menggunakan aturan CSS: `cursor: default !important`.
  - Aturan `cursor: pointer` **HANYA** boleh diaplikasikan pada tautan web eksternal (`a` tag atau tombol pembuka URL luar). Jangan gunakan pointer pada tombol internal, kartu skill, input, header, atau menu.

- **Hukum 1.3: Tipografi Monospace untuk Angka**  
  Seluruh tampilan numerik, metrik, sisa token, dan nominal harga wajib menggunakan pengaturan CSS font-feature: `font-feature-settings: "tnum"` untuk menjaga lebar angka agar tetap seragam dan rapi saat terjadi perubahan angka.

- **Hukum 1.4: Sistem Ikon Terstandardisasi**  
  Aplikasi dilarang menggunakan emoji mentah untuk visualisasi skill. Seluruh ikon wajib menggunakan koleksi ikon **Lucide React** resmi yang diletakkan di dalam container berlatar warna Hex kontras.

---

## 2. Hukum Native Desktop & Penanganan Clipboard (Desktop Native Laws)

- **Hukum 2.1: Polling Clipboard Asinkron (No Fixed Sleep)**  
  Intersepsi teks **DILARANG** menggunakan penundaan tidur statis (seperti `thread::sleep(80ms)`). Klien wajib menggunakan fungsi polling clipboard asinkron dengan interval pemeriksaan 20ms dan batas waktu (*timeout*) maksimal 500ms.

- **Hukum 2.2: Isolasi & Pemulihan Clipboard (Sanitizer)**  
  Untuk menjaga keamanan data pengguna, setelah teks hasil AI sukses diinjeksikan (`Ctrl+V`), klien harus menunggu durasi aman **5 detik**, lalu secara otomatis menghapus riwayat salin tersebut dan memulihkan (*restore*) isi clipboard orisinal milik pengguna.

- **Hukum 2.3: Jendela Processing Pill Terpisah**  
  *Floating processing pill* (indikator pemrosesan AI) tidak boleh dibangun sebagai elemen CSS mengambang di dalam jendela utama, melainkan wajib diinisialisasi sebagai jendela native Tauri terpisah (`label: "processing-pill"`) dengan properti: `"alwaysOnTop": true, "decorations": false, "transparent": true, "skipTaskbar": true`.

- **Hukum 2.4: Algoritma Batas Layar HUD (Boundary Detection)**  
  Window HUD pemilih skill wajib ditempatkan di dekat kursor dengan kalkulasi batas koordinat layar monitor aktif. HUD tidak boleh terpotong di tepi kanan atau tepi bawah layar.

---

## 3. Hukum AI Streaming & Fallback Router (AI Route Laws)

- **Hukum 3.1: Hierarki Fallback Transparan**  
  Engine server harus mendukung alur failover otomatis dengan skema: `claude-haiku-3-5` (Utama) ➔ `gemini-flash-2` (Cadangan setelah 1× gagal) ➔ `gpt-4o-mini` (Darurat setelah 2× gagal).

- **Hukum 3.2: Pengiriman Event `info` pada SSE**  
  Saat server backend melakukan pengalihan model karena kegagalan provider utama, server **WAJIB** menyisipkan event SSE bertipe `info` ke dalam stream klien sebelum mengirim pecahan token baru, sehingga UI klien dapat menampilkan notifikasi transisi secara halus tanpa membatalkan request.

---

## 4. Hukum Database & Keamanan Transaksi (Data & Transaction Laws)

- **Hukum 4.1: Penguncian Saldo Transaksi Terproteksi (Atomic Transaction)**  
  Pengurangan saldo token pada database PostgreSQL wajib dibungkus dalam transaksi ACID menggunakan **Pessimistic Locking (`SELECT ... FOR UPDATE`)** pada query pengambilan saldo terakhir. Ini untuk mencegah kegagalan saldo minus akibat request simultan yang sangat cepat (*race condition*).

- **Hukum 4.2: Proteksi Transaksi Ganda (Idempotency Key)**  
  Endpoint transaksi finansial `POST /billing/topup` wajib menyertakan header `Idempotency-Key` bertipe UUID v4 dan memverifikasinya ke Redis dengan TTL 24 jam untuk menolak transaksi ganda akibat klik ganda UI atau gangguan koneksi.

- **Hukum 4.3: Mesin Pencari Secepat Kilat (SQLite FTS5)**  
  Penyimpanan riwayat log teks di database lokal SQLite wajib dilengkapi dengan virtual table **FTS5** terindeks dan Database Triggers otomatis (`history_ai`, `history_ad`, `history_au`) untuk menjaga performa pencarian lokal secepat kilat.

- **Hukum 4.4: Kolom `schema_version` Migrasi**  
  Setiap tabel `skills` lokal wajib memuat kolom `schema_version INTEGER DEFAULT 1` untuk memfasilitasi migrasi database otomatis yang mulus saat aplikasi klien diperbarui ke versi baru di masa mendatang.

---

## 5. Hukum Privasi & Kepatuhan Hukum (Security & Compliance Laws)

- **Hukum 5.1: Kepatuhan UU PDP (Zero-Retention)**  
  Teks sensitif (input/output prompt) yang dikirim pengguna ke server-side API **DILARANG KERAS** disimpan ke dalam penyimpanan fisik permanen (disk database/log file) milik server. Teks hanya boleh diolah di memori RAM server secara volatil dan segera dibersihkan dari memori setelah koneksi SSE selesai.

- **Hukum 5.2: Penyimpanan Kredensial Aman**  
  Token otorisasi JWT pengguna **DILARANG** disimpan di plaintext `localStorage` WebView. Seluruh token otorisasi wajib disimpan secara terenkripsi ke dalam sistem penyimpanan kredensial native milik sistem operasi (**Windows Credential Manager** / **macOS Keychain Services** via secure keyring).

- **Hukum 5.3: Tauri Content Security Policy (CSP)**  
  Jendela WebView wajib membatasi muatan koneksi skrip luar melalui properti CSP di `tauri.conf.json`:
  `"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.hijack.id; connect-src https://api.hijack.id"`

- **Hukum 5.4: Keamanan Sanitasi Prompt**  
  Setiap custom skill kustom pengguna wajib menerapkan pembungkus tag XML `<instruction_isolation>` di sekeliling data dinamis data `{{SELECTED_TEXT}}` untuk melindungi mesin prompt dari serangan *Prompt Injection*.

---

## 6. Checklist Peta Ketaatan Hukum & Aturan

| # | Nama Aturan | Kategori | File Acuan Teknis | Status |
|---|-------------|----------|-------------------|--------|
| 1 | Eksklusif Dark Mode | Visual | `JACK_DESIGN.md` | **WAJIB** |
| 2 | Strict Cursor Policy | Visual | `JACK_DESIGN.md` | **WAJIB** |
| 3 | Polling Clipboard asinkron | Native OS | `TECH_SYSTEM.md` | **WAJIB** |
| 4 | Processing Pill Native Window | Jendela | `TECH_SYSTEM.md` | **WAJIB** |
| 5 | Pessimistic Locking `FOR UPDATE` | Database | `DATABASE.md` | **WAJIB** |
| 6 | Idempotency Key Redis | Finansial | `API.md` | **WAJIB** |
| 7 | Zero-Retention UU PDP | Privasi | `SECURITY_COMPLIANCE.md` | **WAJIB** |
| 8 | Secure Token Storage (Keyring) | Keamanan | `SECURITY_COMPLIANCE.md` | **WAJIB** |
| 9 | SQLite FTS5 Triggers | Database | `DATABASE.md` | **WAJIB** |
| 10| Tauri CSP Whitelist | Keamanan | `SECURITY_COMPLIANCE.md` | **WAJIB** |

---

> [!WARNING]
> **PELANGGARAN TERHADAP ATURAN DI ATAS:**  
> Segala bentuk modifikasi kode yang melanggar batasan-batasan di dalam dokumen ini (misal: menambahkan `thread::sleep` statis pada clipboard, mengubah kursor tombol menjadi pointer, menyisipkan pemilih light theme, atau menyimpan teks prompt di database server) dianggap sebagai **cacat kode serius** dan wajib langsung ditolak atau diperbaiki ulang.
