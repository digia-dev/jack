# JACK — DESIGN.md v2.1

## Design System Documentation

Versi: 2.1 (Updated per Improvement Report 2026-05-22)\
Produk: JACK — AI Text Assistant\
Platform: Windows & macOS Desktop App\
UI Style: **Apple Human Interface Guidelines — Dark Mode**\
Primary Framework UI: Tauri + Rust + React\
Design Reference: macOS Sonoma, SF Symbols 5, Apple HIG 2024\
Target User: Professional Worker, AI Power User, Writer, Customer Service, Marketing, Office Worker

---

# 1. FILOSOFI DESAIN — APPLE HIG CORE

JACK mengadopsi filosofi desain Apple secara penuh: **clarity, deference, dan depth**.

## 1.1 Tiga Prinsip Utama Apple HIG

### Clarity (Kejelasan)
Setiap elemen UI harus memiliki tujuan yang jelas. Teks harus mudah dibaca di setiap ukuran. Ikon harus presisi dan intuitif. Tidak ada dekorasi yang tidak memiliki fungsi.

- Teks selalu legible, tidak pernah dikorbankan demi estetika
- Hierarki informasi yang jelas melalui ukuran, berat, dan warna
- Ruang putih (negative space) digunakan sebagai elemen aktif, bukan sisa ruang

### Deference (Kepatuhan pada Konten)
UI melayani konten, bukan sebaliknya. Interface sebisa mungkin "menghilang" dan membiarkan konten bicara.

- Background blur dan transparansi mempertahankan konteks visual
- Warna digunakan secara fungsional, bukan dekoratif
- Animasi memperjelas, bukan menghibur

### Depth (Kedalaman Visual)
Layer visual mengkomunikasikan hierarki dan hubungan antar elemen.

- Material layers: base → elevated → overlay → popover
- Bayangan lembut dan konsisten menciptakan kedalaman nyata
- Transisi halus mempertegas hubungan spatial antar view

---

## 1.2 Global Cursor Policy

Ini adalah salah satu perbedaan paling mencolok antara "web yang dibungkus Tauri" dan "desktop app yang sesungguhnya." Developer web cenderung default ke `cursor: pointer` untuk semua tombol, yang terasa aneh di desktop app.

```css
/* === GLOBAL CURSOR POLICY (WAJIB DITERAPKAN) === */
* { cursor: default; }              /* Semua elemen: default arrow */
button, [role="button"], .clickable { cursor: default; }
a { cursor: default; }              /* Internal navigation */
a[href^="http"], a[href^="https"] { cursor: pointer; }  /* External link saja */
input[type="text"], textarea, input[type="search"] { cursor: text; }
input[type="range"] { cursor: ew-resize; }
.resizable-handle { cursor: col-resize; }
```

> **Aturan:** `cursor: pointer` hanya untuk link ke URL eksternal. Semua tombol, card, nav item, dan elemen interaktif lainnya menggunakan `cursor: default`.

---

## 1.3 Pendekatan "Invisible by Default"

JACK hidup di system tray. Saat muncul, ia harus terasa seperti bagian natural dari OS — bukan aplikasi asing yang menonjol. Ini sejalan dengan pendekatan Apple pada utility apps seperti Spotlight, Control Center, dan Notification Center.

---

# 2. VISUAL IDENTITY

## 2.1 Material System — Vibrancy & Translucency

Apple mendefinisikan material sebagai lapisan dengan tingkat keburaman dan vibrancy yang berbeda. JACK mengikuti sistem ini secara ketat.

### Hierarki Material

```
LEVEL 0: Window chrome (paling bawah)
  → background: rgba(28, 28, 30, 0.95) + backdrop-filter: blur(40px) saturate(180%)

LEVEL 1: Sidebar & navigation
  → background: rgba(44, 44, 46, 0.80) + backdrop-filter: blur(20px)

LEVEL 2: Card & content panel
  → background: rgba(58, 58, 60, 0.60) + backdrop-filter: blur(16px)

LEVEL 3: Popover & dropdown
  → background: rgba(72, 72, 74, 0.95) + backdrop-filter: blur(40px)

LEVEL 4: Modal overlay
  → background: rgba(0, 0, 0, 0.50) + backdrop-filter: blur(8px)
```

> **Catatan Windows**: Gunakan DWM Mica effect (Windows 11) sebagai pengganti vibrancy. Fallback ke solid `#1C1C1E` untuk Windows 10.

---

## 2.2 Warna — Apple Dark Mode System Colors

Apple mendefinisikan dua tier warna: **System Colors** (adaptif) dan **Label Colors** (teks).

### System Colors (sesuai Apple HIG Dark Mode)

```css
:root {
  /* === SYSTEM BACKGROUNDS === */
  --color-bg-primary:          #000000;   /* Black — window base */
  --color-bg-secondary:        #1C1C1E;   /* Dark gray — sidebar, grouped content */
  --color-bg-tertiary:         #2C2C2E;   /* Medium gray — cards, input fills */
  --color-bg-quaternary:       #3A3A3C;   /* Light gray — hover states */

  /* === GROUPED BACKGROUNDS === */
  --color-grouped-primary:     #000000;
  --color-grouped-secondary:   #1C1C1E;
  --color-grouped-tertiary:    #2C2C2E;

  /* === FILLS (untuk shapes, overlays) === */
  --color-fill-primary:        rgba(120, 120, 128, 0.36);
  --color-fill-secondary:      rgba(120, 120, 128, 0.32);
  --color-fill-tertiary:       rgba(118, 118, 128, 0.24);
  --color-fill-quaternary:     rgba(118, 118, 128, 0.18);

  /* === SEPARATOR === */
  --color-separator:           rgba(84, 84, 88, 0.65);
  --color-separator-opaque:    #38383A;

  /* === SYSTEM BLUES (Apple's primary accent) === */
  --color-accent:              #0A84FF;   /* Blue Dark — primary CTA, active states */
  --color-accent-hover:        #409CFF;
  --color-accent-muted:        rgba(10, 132, 255, 0.15);

  /* === STATUS COLORS === */
  --color-green:               #30D158;   /* Success */
  --color-orange:              #FF9F0A;   /* Warning */
  --color-red:                 #FF453A;   /* Danger/Error */
  --color-yellow:              #FFD60A;   /* Caution */
  --color-teal:                #5AC8FA;   /* Info */
  --color-indigo:              #5E5CE6;   /* Special */
  --color-purple:              #BF5AF2;   /* Premium/Pro indicator */
  --color-pink:                #FF375F;   /* Urgent */

  /* === BORDERS === */
  --color-border:              rgba(84, 84, 88, 0.35);
  --color-border-strong:       rgba(84, 84, 88, 0.65);
  --color-border-focus:        #0A84FF;
}
```

### Label Colors (Teks)

```css
:root {
  --label-primary:             rgba(255, 255, 255, 1.00);   /* Primary content */
  --label-secondary:           rgba(235, 235, 245, 0.60);   /* Supporting text */
  --label-tertiary:            rgba(235, 235, 245, 0.30);   /* Placeholder, disabled */
  --label-quaternary:          rgba(235, 235, 245, 0.18);   /* Very subtle */
  --label-link:                #0A84FF;
  --label-destructive:         #FF453A;
}
```

---

## 2.3 Tipografi — SF Pro System

Apple menggunakan **SF Pro Display** (judul besar) dan **SF Pro Text** (body konten) sebagai satu keluarga tipografi yang dirancang khusus untuk layar digital.

### Implementasi Cross-Platform

```css
:root {
  /* macOS: sistem otomatis memilih SF Pro */
  /* Windows: Segoe UI Variable (Windows 11) adalah padanan terdekat */
  --font-sans: -apple-system, "SF Pro Text", "Segoe UI Variable Text",
               "Segoe UI", system-ui, sans-serif;

  --font-display: "SF Pro Display", "Segoe UI Variable Display",
                  "Segoe UI", system-ui, sans-serif;

  --font-rounded: "SF Pro Rounded", "Segoe UI Variable", system-ui, sans-serif;

  --font-mono: "SF Mono", "Cascadia Code", "Consolas", monospace;
}
```

### Hierarki Tipografi (mengikuti Apple Type Scale)

| Nama Apple      | Size   | Weight          | Line-Height | Tracking  | Penggunaan                       |
|-----------------|--------|-----------------|-------------|-----------|----------------------------------|
| Large Title     | 34px   | 700 (Bold)      | 41px        | +0.37px   | Hero header, onboarding title    |
| Title 1         | 28px   | 700             | 34px        | +0.36px   | Page title utama                 |
| Title 2         | 22px   | 700             | 28px        | +0.35px   | Section header                   |
| Title 3         | 20px   | 600 (Semibold)  | 24px        | +0.38px   | Card header, panel title         |
| Headline        | 17px   | 600             | 22px        | -0.41px   | List item title, button text     |
| Body            | 17px   | 400 (Regular)   | 22px        | -0.41px   | Konten utama                     |
| Callout         | 16px   | 400             | 21px        | -0.32px   | Deskripsi sekunder               |
| Subheadline     | 15px   | 400             | 20px        | -0.23px   | Metadata, label                  |
| Footnote        | 13px   | 400             | 18px        | -0.08px   | Caption, timestamp               |
| Caption 1       | 12px   | 400             | 16px        | 0         | Tag, badge text                  |
| Caption 2       | 11px   | 400             | 13px        | +0.07px   | Legal, very fine detail          |

```css
/* Contoh implementasi */
.text-large-title  { font-size: 34px; font-weight: 700; line-height: 41px; letter-spacing: 0.37px; font-family: var(--font-display); }
.text-title-1      { font-size: 28px; font-weight: 700; line-height: 34px; letter-spacing: 0.36px; font-family: var(--font-display); }
.text-title-2      { font-size: 22px; font-weight: 700; line-height: 28px; letter-spacing: 0.35px; }
.text-title-3      { font-size: 20px; font-weight: 600; line-height: 24px; letter-spacing: 0.38px; }
.text-headline     { font-size: 17px; font-weight: 600; line-height: 22px; letter-spacing: -0.41px; }
.text-body         { font-size: 17px; font-weight: 400; line-height: 22px; letter-spacing: -0.41px; }
.text-callout      { font-size: 16px; font-weight: 400; line-height: 21px; letter-spacing: -0.32px; }
.text-subheadline  { font-size: 15px; font-weight: 400; line-height: 20px; letter-spacing: -0.23px; }
.text-footnote     { font-size: 13px; font-weight: 400; line-height: 18px; letter-spacing: -0.08px; }
.text-caption-1    { font-size: 12px; font-weight: 400; line-height: 16px; letter-spacing: 0; }
```

---

# 3. LAYOUT SYSTEM

## 3.1 Grid & Spacing — 4pt Base Grid

Apple menggunakan **4pt grid** sebagai unit dasar. Semua margin, padding, dan ukuran komponen adalah kelipatan 4.

```css
:root {
  --space-1:   4px;
  --space-2:   8px;
  --space-3:   12px;
  --space-4:   16px;
  --space-5:   20px;
  --space-6:   24px;
  --space-8:   32px;
  --space-10:  40px;
  --space-12:  48px;
  --space-16:  64px;
  --space-20:  80px;
}
```

## 3.2 Corner Radius — Apple Continuous Curve

Apple menggunakan **superellipse (squircle)** — bukan radius melingkar biasa. Ini disimulasikan dengan nilai radius yang lebih besar dari standar.

```css
:root {
  /* Apple-specific: gunakan nilai yang lebih besar untuk efek squircle */
  --radius-sm:   6px;    /* Tag, badge kecil */
  --radius-md:   10px;   /* Button, input */
  --radius-lg:   14px;   /* Card, panel */
  --radius-xl:   20px;   /* Modal, sheet */
  --radius-2xl:  28px;   /* Large card, popover utama */
  --radius-full: 9999px; /* Pill, avatar */
}

/* Simulasi squircle Apple menggunakan clip-path di elemen penting */
.squircle {
  border-radius: var(--radius-2xl);
  /* atau gunakan SVG clip-path untuk presisi penuh */
}
```

## 3.3 Struktur Window Utama

```
┌─────────────────────────────────────────────────────┐
│  Traffic Lights  │  Window Title (centered)          │  ← Title Bar: 52px
├────────┬────────────────────────────────────────────┤
│        │                                             │
│        │                                             │
│ Side-  │         Main Content Area                  │
│  bar   │                                             │
│        │                                             │
│ 224px  │                                             │
│        │                                             │
└────────┴────────────────────────────────────────────┘

Window minimum: 960×640px
Window default:  1280×800px
```

---

# 4. KOMPONEN SISTEM

## 4.1 Sidebar

Sidebar JACK mengikuti pola **macOS Settings / Finder sidebar** — bukan sidebar web app generik.

```css
.sidebar {
  width: 224px;                              /* Apple standard sidebar width */
  background: rgba(28, 28, 30, 0.95);
  backdrop-filter: blur(40px) saturate(180%);
  border-right: 1px solid var(--color-separator);
  padding: var(--space-3) var(--space-2);
}

/* Sidebar section header */
.sidebar-section-label {
  font: var(--text-footnote);
  font-weight: 600;
  color: var(--label-secondary);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  padding: var(--space-4) var(--space-3) var(--space-2);
}

/* Sidebar item */
.sidebar-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: 36px;                              /* Apple standard list row */
  padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--label-primary);
  font: var(--text-subheadline);
  font-weight: 500;
  transition: background 100ms ease;
  cursor: default;                           /* macOS uses default, not pointer */
}

.sidebar-item:hover {
  background: var(--color-fill-tertiary);
}

.sidebar-item.active {
  background: var(--color-accent);
  color: white;
}

/* Icon dalam sidebar: 18×18px, menggunakan SF Symbols style */
.sidebar-item .icon {
  width: 18px;
  height: 18px;
  opacity: 0.85;
}
```

### Sidebar Navigation JACK

```
┌─────────────────────┐
│  ⚡ JACK            │  ← App name, bukan header section
│                     │
│  UMUM               │  ← Section label (uppercase, small)
│  🏠 Dashboard       │
│  ⚡ Skills          │  ← Active item (biru)
│  📋 History         │
│  📄 Templates       │
│                     │
│  AKUN               │
│  💳 Billing         │
│  ⚙️  Settings        │
│                     │
│  ─────────────────  │  ← Separator
│  [Avatar] Budi      │  ← User profile: paling bawah
│  847.293 token      │  ← Token balance: angka
│  ≈ 1.700 balasan CS │  ← Human-readable estimate (subtext, label-tertiary)
└─────────────────────┘
```

---

## 4.2 Button System

Apple memiliki hierarki button yang sangat ketat: **Filled → Tinted → Gray → Plain**.

```css
/* === PRIMARY BUTTON (Filled) === */
.btn-primary {
  height: 36px;
  padding: 0 var(--space-4);
  background: var(--color-accent);
  color: white;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.23px;
  border: none;
  cursor: default;
  transition: opacity 150ms ease, transform 100ms ease;
}
.btn-primary:hover    { opacity: 0.88; }
.btn-primary:active   { transform: scale(0.97); opacity: 0.75; }
.btn-primary:disabled { opacity: 0.35; pointer-events: none; }

/* === SECONDARY BUTTON (Tinted) === */
.btn-secondary {
  height: 36px;
  padding: 0 var(--space-4);
  background: var(--color-accent-muted);
  color: var(--color-accent);
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: default;
  transition: background 150ms ease;
}
.btn-secondary:hover { background: rgba(10, 132, 255, 0.22); }

/* === TERTIARY BUTTON (Gray) === */
.btn-tertiary {
  height: 36px;
  padding: 0 var(--space-4);
  background: var(--color-fill-secondary);
  color: var(--label-primary);
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 500;
  border: none;
  cursor: default;
}

/* === DESTRUCTIVE BUTTON === */
.btn-destructive {
  height: 36px;
  padding: 0 var(--space-4);
  background: var(--color-fill-secondary);
  color: var(--color-red);
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  border: none;
  cursor: default;
}

/* === ICON BUTTON === */
.btn-icon {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm);
  color: var(--label-secondary);
  cursor: default;
  transition: background 100ms, color 100ms;
}
.btn-icon:hover {
  background: var(--color-fill-tertiary);
  color: var(--label-primary);
}

/* === BUTTON SIZES === */
.btn-sm { height: 28px; padding: 0 var(--space-3); font-size: 13px; }
.btn-md { height: 36px; padding: 0 var(--space-4); font-size: 15px; } /* default */
.btn-lg { height: 44px; padding: 0 var(--space-5); font-size: 17px; } /* touch target */
```

---

## 4.3 Input Fields

```css
/* Apple-style text input */
.input {
  height: 36px;
  padding: 0 var(--space-3);
  background: var(--color-fill-tertiary);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-family: var(--font-sans);
  color: var(--label-primary);
  outline: none;
  transition: border-color 150ms ease, background 150ms ease;
  caret-color: var(--color-accent);
}

.input::placeholder { color: var(--label-tertiary); }

.input:hover  { background: var(--color-fill-secondary); }

.input:focus  {
  background: var(--color-fill-tertiary);
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-muted);
}

/* Search field (dengan ikon di dalam) */
.input-search {
  padding-left: 34px;  /* ruang untuk ikon search */
  background-image: url("icon-search.svg");
  background-repeat: no-repeat;
  background-position: 10px center;
  background-size: 16px;
}

/* Textarea */
.textarea {
  padding: var(--space-2) var(--space-3);
  background: var(--color-fill-tertiary);
  border: 1px solid transparent;
  border-radius: var(--radius-lg);
  font-size: 15px;
  font-family: var(--font-sans);
  color: var(--label-primary);
  resize: vertical;
  min-height: 120px;
  transition: border-color 150ms;
}
.textarea:focus {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-muted);
  outline: none;
}
```

---

## 4.4 Card System

Apple menggunakan **grouped list** dan **inset grouped** sebagai pola utama untuk content cards.

```css
/* Card dasar */
.card {
  background: var(--color-bg-tertiary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  overflow: hidden;
  transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1),
              box-shadow 200ms ease;
}

.card:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3),
              0 1px 4px rgba(0, 0, 0, 0.2);
}

/* Skill Card — lebih kaya visual */
.skill-card {
  background: var(--color-bg-tertiary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  padding: var(--space-4);
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  gap: var(--space-2);
  transition: all 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.skill-card:hover {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 1px var(--color-accent),
              0 4px 20px rgba(10, 132, 255, 0.12);
  transform: translateY(-2px);
}

/* Skill icon (colored container + Lucide icon — konsisten cross-platform) */
/* PENTING: Jangan gunakan emoji langsung — ukuran tidak konsisten antar OS */
.skill-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  /* background diset via inline style: skill.color + "26" (hex 15% alpha) */
}

/* Contoh implementasi React: */
/*
<div
  className="skill-icon"
  style={{ background: skill.color + "26" }}  // hex + 15% alpha
>
  <LucideIcon name={skill.icon} color={skill.color} size={20} />
</div>
*/
/* skill.icon: nama Lucide icon string ("headphones", "pencil", "globe", dll) */
/* skill.color: hex color string (#007AFF, #30D158, dll) */

/* Stat card (untuk Dashboard overview) */
.stat-card {
  background: var(--color-bg-secondary);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
}

.stat-card .stat-value {
  font-size: 34px;
  font-weight: 700;
  letter-spacing: -0.5px;
  font-feature-settings: "tnum";   /* tabular numbers untuk alignment */
  font-family: var(--font-display);
}

.stat-card .stat-label {
  font-size: 13px;
  color: var(--label-secondary);
  margin-top: var(--space-1);
}
```

---

## 4.5 Modal & Sheet System

Apple membedakan **Alert** (pilihan kritis), **Sheet** (task sekunder), dan **Popover** (info tambahan).

```css
/* === MODAL OVERLAY === */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: backdropFadeIn 200ms ease;
}

@keyframes backdropFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* === MODAL PANEL === */
.modal {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-xl);
  border: 1px solid var(--color-border);
  box-shadow: 0 32px 80px rgba(0, 0, 0, 0.6),
              0 8px 24px rgba(0, 0, 0, 0.4),
              inset 0 1px 0 rgba(255, 255, 255, 0.06);
  padding: var(--space-6);
  min-width: 320px;
  max-width: 560px;
  animation: modalScaleIn 250ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes modalScaleIn {
  from { opacity: 0; transform: scale(0.94) translateY(8px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

/* === ALERT (macOS style — dua button: default kiri, destructive kanan) === */
.alert .alert-title    { font-size: 17px; font-weight: 600; margin-bottom: var(--space-2); }
.alert .alert-message  { font-size: 13px; color: var(--label-secondary); }
.alert .alert-actions  { display: flex; gap: var(--space-2); margin-top: var(--space-5); justify-content: flex-end; }

/* === BOTTOM SHEET (untuk Skill Switcher HUD) === */
.hud-panel {
  position: fixed;
  background: rgba(44, 44, 46, 0.92);
  backdrop-filter: blur(40px) saturate(200%);
  border: 1px solid var(--color-separator);
  border-radius: var(--radius-xl);
  padding: var(--space-2);
  min-width: 280px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5),
              0 4px 12px rgba(0, 0, 0, 0.3);
  animation: hudSlideIn 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes hudSlideIn {
  from { opacity: 0; transform: scale(0.92) translateY(4px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}
```

---

## 4.6 List & Table System

```css
/* Apple-style list row */
.list-row {
  display: flex;
  align-items: center;
  height: 44px;                /* Apple minimum touch target */
  padding: 0 var(--space-4);
  border-bottom: 1px solid var(--color-separator);
  transition: background 80ms ease;
  cursor: default;
}

.list-row:hover   { background: var(--color-fill-quaternary); }
.list-row:active  { background: var(--color-fill-tertiary); }
.list-row:last-child { border-bottom: none; }

/* Disclosure chevron (Apple standard) */
.list-row .chevron {
  width: 8px;
  height: 14px;
  color: var(--label-tertiary);
  margin-left: auto;
}

/* Inset grouped list (seperti macOS Settings) */
.list-group {
  background: var(--color-bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  overflow: hidden;
}

/* Table header */
.table-header-cell {
  font-size: 12px;
  font-weight: 600;
  color: var(--label-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: var(--space-2) var(--space-4);
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-separator);
}
```

---

## 4.7 Toggle & Controls

```css
/* macOS-style toggle switch */
.toggle {
  width: 51px;
  height: 31px;
  border-radius: 9999px;
  background: var(--color-fill-tertiary);
  border: none;
  position: relative;
  cursor: default;
  transition: background 250ms ease;
}

.toggle.checked { background: var(--color-green); }

.toggle::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 25px;
  height: 25px;
  border-radius: 9999px;
  background: white;
  box-shadow: 0 2px 6px rgba(0,0,0,0.35), 0 1px 2px rgba(0,0,0,0.2);
  transition: transform 250ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toggle.checked::after { transform: translateX(20px); }

/* Segmented Control (untuk Grid/List toggle, filter tabs) */
.segmented-control {
  display: flex;
  background: var(--color-fill-tertiary);
  border-radius: var(--radius-md);
  padding: 2px;
  gap: 2px;
}

.segmented-control .segment {
  flex: 1;
  height: 28px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  color: var(--label-secondary);
  border: none;
  background: transparent;
  cursor: default;
  transition: all 150ms ease;
}

.segmented-control .segment.active {
  background: var(--color-bg-secondary);
  color: var(--label-primary);
  box-shadow: 0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2);
}
```

---

## 4.8 Badge & Tag

```css
/* Badge (notification count, pro indicator) */
.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 var(--space-1);
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  background: var(--color-red);
  color: white;
}

/* Tag / Chip (untuk category label) */
.tag {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 var(--space-2);
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 500;
  background: var(--color-fill-secondary);
  color: var(--label-secondary);
}

.tag-accent   { background: var(--color-accent-muted); color: var(--color-accent); }
.tag-green    { background: rgba(48, 209, 88, 0.15);   color: var(--color-green); }
.tag-orange   { background: rgba(255, 159, 10, 0.15);  color: var(--color-orange); }
.tag-red      { background: rgba(255, 69, 58, 0.15);   color: var(--color-red); }
.tag-purple   { background: rgba(191, 90, 242, 0.15);  color: var(--color-purple); }
```

---

## 4.9 Toast Notification

Mengikuti **macOS Notification Center** style — muncul dari kanan atas, animasi slide + fade.

```css
.toast {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: rgba(44, 44, 46, 0.95);
  backdrop-filter: blur(40px) saturate(180%);
  border: 1px solid var(--color-separator);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4),
              0 2px 8px rgba(0, 0, 0, 0.3);
  min-width: 260px;
  max-width: 380px;
  animation: toastSlideIn 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes toastSlideIn {
  from { opacity: 0; transform: translateX(calc(100% + 24px)); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes toastSlideOut {
  from { opacity: 1; transform: translateX(0); max-height: 80px; }
  to   { opacity: 0; transform: translateX(calc(100% + 24px)); max-height: 0; }
}

.toast-icon   { font-size: 20px; flex-shrink: 0; }
.toast-title  { font-size: 13px; font-weight: 600; color: var(--label-primary); }
.toast-body   { font-size: 13px; color: var(--label-secondary); margin-top: 2px; }
```

---

# 5. ANIMASI SYSTEM

## 5.1 Easing Functions Apple

```css
:root {
  /* Apple's core easing curves */
  --ease-spring:    cubic-bezier(0.34, 1.56, 0.64, 1);   /* Spring bounce — untuk modal, card */
  --ease-out-expo:  cubic-bezier(0.16, 1, 0.3, 1);        /* Fast out — untuk slide, drawer */
  --ease-out-quart: cubic-bezier(0.25, 1, 0.5, 1);        /* Smooth out — untuk fade */
  --ease-standard:  cubic-bezier(0.2, 0, 0, 1);           /* Material-style — untuk transisi halaman */
  --ease-linear:    linear;
}
```

## 5.2 Duration Standards

| Kategori             | Durasi   | Curve           | Contoh                              |
|----------------------|----------|-----------------|-------------------------------------|
| Micro               | 80ms     | `ease-out-quart`| Hover, active state                 |
| Short               | 150ms    | `ease-out-quart`| Button press, toggle                |
| Medium              | 220ms    | `ease-out-expo` | Dropdown buka, tooltip              |
| Modal / Sheet       | 280ms    | `ease-spring`   | Modal muncul/hilang                 |
| Page transition     | 320ms    | `ease-standard` | Navigasi antar halaman              |
| Loading / Skeleton  | 1.4s     | `ease-linear`   | Skeleton shimmer (loop)             |

## 5.3 Motion Principles

**Aturan Apple untuk animasi:**

1. Animasi harus memiliki tujuan fisik — objek harus bergerak seolah memiliki massa
2. Tidak ada animasi yang lebih dari 400ms kecuali loading state
3. Tidak ada animasi bouncing yang berlebihan — spring hanya untuk modal dan card masuk
4. Gunakan `prefers-reduced-motion` media query untuk aksesibilitas

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

# 6. HALAMAN — SPESIFIKASI DETAIL

## 6.1 Dashboard

### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Good morning, Budi 👋                                       │  ← Large Title
│  847.293 tokens tersisa · Plan: Pro                          │  ← Subheadline, label-secondary
│                                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │  ← Stat cards, 4 kolom
│  │ 1.247    │ │ 2.3 jt   │ │ 42 min   │ │ CS Reply ⭐  │   │
│  │ Transform│ │ Tokens   │ │ Hemat    │ │ Fav Skill    │   │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │
│                                                              │
│  Skill Terakhir Dipakai                            Semua →   │  ← Section header + link
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐               │  ← Skill cards, horizontal scroll
│  │ 🎧     │ │ ✍️     │ │ 🌐    │ │ + Buat │               │
│  │ CS     │ │ Grammar│ │ Trans  │ │ Skill  │               │
│  └────────┘ └────────┘ └────────┘ └────────┘               │
│                                                              │
│  Aktivitas Hari Ini                                          │  ← Chart section
│  [Line chart — transformations per jam, biru tipis]          │
│                                                              │
│  History Terbaru                                  Semua →    │
│  [List group — 5 item terakhir, inset grouped style]         │
└─────────────────────────────────────────────────────────────┘
```

### Stat Card Detail

Nilai angka menggunakan `font-feature-settings: "tnum"` untuk tabular numbers. Label di atas angka, bukan di bawah (sesuai iOS widget convention).

---

## 6.2 Skills Page

### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Skills                                    [+ Buat Skill]   │
│                                                              │
│  [🔍 Cari skill...]    [Semua ▾] [Kategori ▾]  [⊞] [≡]    │
│                                                              │
│  TEMPLATE OFICIAL (16)                                       │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐   │
│  │ 🎧 CS  │ │ 📊 Akt │ │ ✍️ Grm│ │ 🌐 Trs │ │ ...    │   │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────┘   │
│                                                              │
│  SKILL SAYA (3)                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ + Buat Skill Baru                                      │ │
│  └────────────────────────────────────────────────────────┘ │
│  ┌────────┐ ┌────────┐ ┌────────┐                          │
│  │ Custom │ │ Custom │ │ Custom │                           │
│  └────────┘ └────────┘ └────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

### Skill Card Detail

```
┌──────────────────────────────────┐
│  🎧  [icon container, 40×40px]   │
│                                  │
│  Customer Service    ⭐ Favorit  │  ← Headline + badge
│  Tulis ulang sebagai balasan     │  ← Callout, label-secondary, 2 baris max
│  CS yang hangat & profesional.   │
│                                  │
│  [CS] [Bahasa ID]                │  ← Tag chips
│                                  │
│  247 kali dipakai    [▶ Gunakan] │  ← Footer: Footnote + btn-secondary-sm
└──────────────────────────────────┘
```

---

## 6.3 Skill Detail Panel (Right Panel)

Saat user klik skill, panel kanan muncul dengan animasi slide dari kanan (bukan modal).

```
┌────────────────────────────────────┐
│  ← Kembali                         │  ← Nav back
│                                     │
│  🎧                                 │  ← Icon besar (56×56px)
│  Customer Service                   │  ← Title 1
│  Template Resmi · Kategori CS       │  ← Subheadline, label-secondary
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  DESKRIPSI                          │  ← Section label
│  Tulis ulang teks yang diberikan    │
│  sebagai balasan CS yang sopan...   │
│                                     │
│  SYSTEM PROMPT                      │
│  ┌─────────────────────────────┐    │  ← Code block style
│  │ Kamu adalah agen customer   │    │
│  │ service yang ramah...       │    │
│  └─────────────────────────────┘    │
│                                     │
│  CONTOH                             │
│  Input:  "pelanggan komplain..."    │
│  Output: "Terima kasih sudah..."    │
│                                     │
│  ─────────────────────────────────  │
│                                     │
│  [▶ Gunakan Skill]    [Duplikat]   │
│  [✏️ Edit]            [🗑 Hapus]    │
└────────────────────────────────────┘
```

---

## 6.4 Skill Switcher HUD

HUD muncul dekat posisi cursor saat `Ctrl+Alt+J` ditekan. Ini adalah elemen UI paling penting untuk daily workflow.

```
┌────────────────────────────────────┐
│  🔍 Cari atau tekan angka...        │  ← Search inline
│  ─────────────────────────────────  │
│  1  🎧  Customer Service           │
│  2  ✍️   Grammar Fixer             │
│  3  🌐  Translator EN→ID           │
│  4  📊  Akuntan                    │
│  5  📝  Summarizer                 │
│  ─────────────────────────────────  │
│  ↑↓ navigasi · Enter pilih · Esc tutup │  ← Footer hint, Caption
└────────────────────────────────────┘
```

**Perilaku:**
- Muncul di atas cursor jika cursor di bawah 50% layar; di bawah cursor jika di atas 50%
- Hug ke tepi layar jika terlalu dekat border
- Dismiss otomatis setelah 8 detik idle
- Search real-time memfilter list tanpa animasi delay

**HUD Boundary Detection Algorithm (Rust):**

```rust
fn calculate_hud_position(
    cursor: (i32, i32),
    screen: (i32, i32),
    hud_size: (i32, i32)
) -> (i32, i32) {
    let margin = 12;
    let hud_w = hud_size.0;
    let hud_h = hud_size.1;

    // Posisi default: di bawah kanan cursor
    let mut x = cursor.0 + margin;
    let mut y = cursor.1 + margin;

    // Jika melebihi batas kanan layar
    if x + hud_w > screen.0 - margin {
        x = cursor.0 - hud_w - margin;
    }

    // Jika melebihi batas bawah layar
    if y + hud_h > screen.1 - margin {
        y = cursor.1 - hud_h - margin;
    }

    (x.max(margin), y.max(margin))
}
```

---

## 6.5 Processing State (AI sedang bekerja)

Saat AI memproses, JACK menampilkan **floating pill** kecil di pojok kanan atas layar — tidak menghalangi pekerjaan user.

> **[CRITICAL]** Processing pill harus muncul di atas **semua** window lain (termasuk Excel, Word). Ini membutuhkan Tauri window terpisah dengan `alwaysOnTop: true`, bukan hanya CSS z-index.

**Konfigurasi Tauri window (tauri.conf.json):**

```json
{
  "windows": [
    { "label": "main", "title": "JACK", "width": 1280, "height": 800 },
    {
      "label": "processing-pill",
      "alwaysOnTop": true,
      "decorations": false,
      "transparent": true,
      "skipTaskbar": true,
      "resizable": false,
      "width": 280,
      "height": 44,
      "visible": false
    }
  ]
}
```

**CSS untuk window processing-pill:**

```css
.processing-pill {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  height: 36px;
  padding: 0 var(--space-3);
  background: rgba(44, 44, 46, 0.95);
  backdrop-filter: blur(40px);
  border: 1px solid var(--color-separator);
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--label-primary);
  box-shadow: 0 4px 16px rgba(0,0,0,0.4);
  animation: pillSlideIn 200ms var(--ease-spring);
  /* Tidak perlu z-index — ini window terpisah */
}
```

States (diimplementasi dengan background color + ikon):
- `processing` → spinner biru + "JACK sedang memproses..."
- `done` → checkmark hijau + "Selesai · 230 token" (auto-dismiss 2 detik)
- `error` → X merah + pesan error (tap to dismiss)
- `cancelled` → abu-abu + "Dibatalkan"

---

## 6.6 History Page

Menggunakan **master-detail** layout seperti macOS Mail. Master panel minimum **320px**, detail panel minimum **640px**.

> **Responsive behavior:** Di window < 1100px, tampilkan satu panel sekaligus (seperti iOS Split View). Master panel harus collapsible dengan toggle button.

```
┌────────────────────────┬──────────────────────────────────┐
│  History          [◀]  │                                   │
│  [🔍 Cari...]          │  [Pilih item di kiri untuk       │
│  [Hari Ini ▾] [Skill ▾]│   melihat detail]                │
│                         │                                   │
│  HARI INI              │                                   │
│  ┌────────────────────┐│                                   │
│  │ 🎧 CS Reply        ││  ← Item terpilih (highlighted    │
│  │ "pelanggan komp..."││    dengan accent background)     │
│  │ 14:32 · 230 token  ││                                   │
│  └────────────────────┘│                                   │
│  ┌────────────────────┐│                                   │
│  │ ✍️ Grammar         ││                                   │
│  │ "The report show..."││                                  │
│  │ 11:20 · 89 token   ││                                   │
│  └────────────────────┘│                                   │
└────────────────────────┴──────────────────────────────────┘
```

---

## 6.7 Billing Page

```
┌─────────────────────────────────────────────────────────────┐
│  Billing & Token                                             │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │  Plan Pro  ·  Aktif hingga 22 Juni 2026             │    │  ← Banner plan aktif
│  │  847.293 token tersisa                              │    │
│  │  ████████████████████░░░░░░  82%                   │    │  ← Progress bar
│  │  [Perbarui]  [Batalkan Langganan]                  │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                              │
│  Paket Token                                                 │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │ Mini     │ │ Standar  │ │ Plus     │ │ Jumbo    │       │
│  │ 100rb    │ │ 300rb  ⭐│ │ 750rb    │ │ 2jt      │       │
│  │ Rp 15rb  │ │ Rp 35rb │ │ Rp 75rb  │ │ Rp 150rb │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│                                                              │
│  Riwayat Transaksi                                           │
│  [List group — inset grouped, 5 transaksi terakhir]          │
└─────────────────────────────────────────────────────────────┘
```

---

# 7. AKSESIBILITAS — APPLE STANDARD

## 7.1 Contrast & Color

- Teks body minimum **4.5:1** contrast ratio (WCAG AA)
- Teks besar minimum **3:1** contrast ratio
- Jangan pernah gunakan warna sebagai satu-satunya penyampai informasi (selalu tambahkan ikon atau label)

## 7.2 Keyboard Navigation

Semua elemen interaktif harus dapat dicapai dengan Tab. Focus state menggunakan outline `3px solid var(--color-accent)` dengan offset `2px`.

```css
:focus-visible {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: inherit;
}
```

## 7.3 Touch Target

Minimum touch target: **44×44px** (Apple standard). Elemen kecil seperti icon button menggunakan padding untuk memperluas area hit.

```css
.btn-icon {
  /* Visual: 32×32px, touch target: 44×44px */
  width: 32px;
  height: 32px;
  margin: -6px;     /* expand hit area */
  padding: 6px;
}
```

---

# 8. PLATFORM ADAPTATION

## 8.1 macOS-Specific

```css
/* Title bar integration */
.title-bar {
  -webkit-app-region: drag;       /* drag to move window */
  height: 52px;
  padding-left: 80px;             /* space for traffic lights */
}

.title-bar .controls {
  -webkit-app-region: no-drag;    /* buttons tidak ikut drag */
}

/* Vibrancy — hanya macOS */
@supports (-webkit-backdrop-filter: blur(1px)) {
  .sidebar {
    background: rgba(28, 28, 30, 0.75);
    -webkit-backdrop-filter: blur(40px) saturate(180%);
  }
}
```

**Hal yang hanya ada di macOS:**
- Traffic light buttons (close, minimize, zoom) — jangan disembunyikan
- Context menu mengikuti macOS native (via Tauri menu API)
- Accessibility API permission dialog dengan penjelasan jelas di onboarding

## 8.2 Windows-Specific

```css
/* Windows 11: Mica effect via CSS background */
@media (prefers-color-scheme: dark) {
  .app-window {
    /* Mica diaktifkan via Tauri window config */
    background: transparent;
  }
}

/* Windows 10 fallback */
.sidebar-fallback {
  background: #1C1C1E;            /* solid, tanpa blur */
}
```

**Hal yang berbeda di Windows:**
- Tidak ada traffic lights — gunakan custom titlebar dengan Minimize / Maximize / Close
- System tray icon menggunakan `.ico` format
- DWM Mica/Acrylic diaktifkan via Tauri `decorations: false` + custom titlebar

---

# 9. ICONOGRAFI

## 9.1 SF Symbols (macOS) / Lucide Icons (Windows)

Pendekatan: gunakan **Lucide Icons** sebagai base (tersedia cross-platform), dengan fallback ke SF Symbols di macOS via CSS class swap.

| Elemen               | Lucide Icon      | SF Symbol (macOS)        |
|----------------------|------------------|--------------------------|
| Dashboard            | `layout-grid`    | `square.grid.2x2`        |
| Skills               | `zap`            | `bolt`                   |
| History              | `clock`          | `clock`                  |
| Templates            | `file-text`      | `doc.text`               |
| Billing              | `credit-card`    | `creditcard`             |
| Settings             | `settings`       | `gear`                   |
| Search               | `search`         | `magnifyingglass`        |
| Add                  | `plus`           | `plus`                   |
| Edit                 | `pencil`         | `pencil`                 |
| Delete               | `trash-2`        | `trash`                  |
| Favorite             | `star`           | `star`                   |
| Chevron (nav)        | `chevron-right`  | `chevron.right`          |
| Close                | `x`              | `xmark`                  |

**Ukuran standar:**
- Navigation icon: 20×20px, stroke-width 1.5
- Inline icon: 16×16px, stroke-width 1.5
- Hero icon: 24×24px, stroke-width 1.5
- Large (illustrative): 48×48px, stroke-width 1.25

---

# 10. TRAY ICON

## 10.1 Tray Icon States

Tray icon menggunakan warna monochrome + dot badge — persis seperti konvensi macOS menu bar icons.

| State              | Icon                                     | Arti                            |
|--------------------|------------------------------------------|---------------------------------|
| Idle (logged in)   | `J` putih, 60% opacity                   | Normal, siap digunakan          |
| Processing         | `J` putih + spinner biru overlay         | AI sedang bekerja               |
| Success flash      | `J` putih + dot hijau (200ms)            | Transformasi berhasil           |
| Error flash        | `J` putih + dot merah (300ms)            | Terjadi error                   |
| Low tokens         | `J` putih + dot oranye (persistent)      | Sisa < 2.000 token              |
| Logged out         | `J` abu-abu, 40% opacity                 | Belum login                     |
| Offline            | `J` putih + garis diagonal               | Tidak ada koneksi               |

---

# 11. ONBOARDING

## 11.1 Flow (5 Langkah)

Mengikuti Apple's "welcome screen" convention — layar penuh dengan ilustrasi di atas, teks di bawah, navigasi bawah.

```
Step 1: Welcome
  [Ilustrasi: JACK logo + glow, centered]
  "Selamat datang di JACK"              ← Large Title
  "AI yang bekerja di mana pun kamu     ← Body, label-secondary
  bekerja — tanpa keluar dari app."
  [Buat Akun]  [Sudah punya akun? Login]

Step 2: Permission (macOS)
  [Ilustrasi: tangan + kunci]
  "Izinkan Aksesibilitas"
  "JACK perlu akses untuk membaca dan   ← Penjelasan jujur, tanpa jargon
  mengganti teks yang kamu pilih."
  [Buka System Settings →]

Step 3: Coba Sekarang
  [Live demo area — user bisa ketik teks, pilih, tekan shortcut]
  "Pilih teks ini dan tekan ⌃⌥P"
  [Demo text area siap dicoba]

Step 4: Pilih Skill Pertama
  [3 skill card — CS Reply, Grammar, Translator]
  "Mulai dengan satu skill favoritmu"

Step 5: Selesai
  [Checkmark besar, animasi]
  "Kamu sudah siap!"
  [Mulai Gunakan JACK →]
```

---

# 12. DATA VISUALIZATION

## 12.1 Chart Style

Untuk usage chart di Dashboard, gunakan pendekatan minimalist Apple:

- **Line chart**: garis tipis (1.5px) berwarna `var(--color-accent)`, fill dengan gradient transparan ke bawah
- **No gridlines** — hanya axis line horizontal di bawah
- **Tooltip**: floating pill dengan backdrop blur, sama seperti toast
- **No legend** untuk chart single-series

```css
.chart-area {
  background: transparent;          /* tidak ada background card di dalam chart */
}

.chart-line {
  stroke: var(--color-accent);
  stroke-width: 1.5;
  fill: none;
}

.chart-fill {
  fill: url(#chartGradient);        /* gradient dari accent ke transparent */
  opacity: 0.15;
}

/* SVG gradient definition */
/* from: rgba(10, 132, 255, 0.4) */
/* to:   rgba(10, 132, 255, 0)   */
```

---

# 13. DARK MODE SEBAGAI DEFAULT

JACK **hanya mendukung Dark Mode** di versi MVP. Opsi Light Mode dan System (mengikuti OS) **dihapus dari Settings MVP**.

Alasan:
1. Target user (professional, knowledge worker) dominan menggunakan dark mode
2. Konsistensi visual lebih mudah dijaga dalam satu tema
3. Glassmorphism dan vibrancy bekerja optimal di dark mode
4. Infrastruktur light mode belum tersedia — lebih baik jujur daripada menampilkan opsi yang tidak berfungsi

**Settings UI — tema harus menampilkan:**
```
Tema: ● Dark Mode  (satu-satunya pilihan)
      "Light mode akan tersedia di pembaruan mendatang."
```

Light mode akan ditambahkan di fase post-MVP menggunakan CSS custom properties yang didefinisikan ulang per tema.

---

# 14. DO & DON'T

## ✅ DO (Lakukan)

- Gunakan spacing berbasis 4pt grid secara konsisten
- Gunakan `cursor: default` untuk semua UI elements (bukan `pointer`) — ini macOS convention
- Gunakan `font-feature-settings: "tnum"` untuk semua angka
- Gunakan separator line untuk memisahkan section, bukan card container
- Gunakan sistem warna Apple yang sudah didefinisikan — jangan buat warna baru
- Semua animasi harus ada tujuan fisik/spatial

## ❌ DON'T (Jangan)

- Jangan gunakan `border-radius` lebih dari 28px untuk container utama
- Jangan gunakan shadow yang terlalu besar atau terlalu dramatis
- Jangan gunakan warna accent lebih dari 20% dari total UI surface
- Jangan gunakan animasi bounce berlebihan di semua elemen (hanya untuk modal masuk/keluar)
- Jangan campur dua tipografi display yang berbeda dalam satu halaman
- Jangan gunakan `cursor: pointer` untuk tombol — ini adalah kebiasaan web, bukan macOS native
- Jangan gunakan outline/glow sebagai hover state utama — gunakan background fill

---

# 15. ONBOARDING — PRE-PERMISSION SCREEN (macOS)

Sebelum dialog sistem macOS muncul untuk izin Accessibility, tampilkan **pre-permission screen** untuk mengurangi penolakan:

```
┌─────────────────────────────────┐
│  🔒  Tentang Izin Ini           │
│                                 │
│  JACK butuh izin "Accessibility"│
│  untuk satu tujuan saja:        │
│                                 │
│  ✓  Membaca teks yang kamu      │
│     pilih (bukan yang kamu      │
│     ketik)                      │
│                                 │
│  ✓  Mengganti teks hasil AI     │
│     secara otomatis             │
│                                 │
│  ✗  JACK tidak menyimpan atau   │
│     mengirim keystroke apapun   │
│                                 │
│  [Lanjutkan & Beri Izin →]      │
│  [Pelajari lebih lanjut]        │
└─────────────────────────────────┘
```

Tampilkan screen ini sebagai modal sebelum `tauri::api::shell::open()` membuka System Settings. Button "Pelajari lebih lanjut" membuka halaman privasi JACK di browser.

---

# END OF DESIGN.md v2.1

*JACK Design System v2.1 — Apple Human Interface Guidelines Adaptation*\
*Dibuat untuk Tauri + React*\
*Last Updated: 2026-05-22 (Updated per Improvement Report)*
