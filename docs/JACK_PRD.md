# Jack — Product Requirements Document (PRD)

**Version:** 1.1.0  
**Status:** Draft  
**Last Updated:** 2026-05-22 (Updated per Improvement Report)  
**Owner:** Product Team  
**Classification:** Internal — Confidential

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Goals](#2-product-vision--goals)
3. [Target Users & Personas](#3-target-users--personas)
4. [Market Context](#4-market-context)
5. [System Architecture](#5-system-architecture)
6. [Tech Stack](#6-tech-stack)
7. [Feature Specifications](#7-feature-specifications)
   - 7.1 Auth & User Management
   - 7.2 Token Economy
   - 7.3 Global Hotkey & Text Interception
   - 7.4 Skills System
   - 7.5 AI Prompt Engine
   - 7.6 Prompt History & Audit Log
   - 7.7 Settings & Customization
   - 7.8 Billing & Payments
   - 7.9 UI / UX Design System
   - 7.10 Notifications & Feedback
   - 7.11 Auto-Updater
   - 7.12 Local / Privacy Mode
   - 7.13 Team & Workspace (Post-MVP)
   - 7.14 Skill Marketplace (Post-MVP)
8. [Database Schema](#8-database-schema)
9. [API Specification](#9-api-specification)
10. [Security Requirements](#10-security-requirements)
11. [Performance Requirements](#11-performance-requirements)
12. [Platform Support](#12-platform-support)
13. [Monetization & Pricing](#13-monetization--pricing)
14. [MVP Scope & Exclusions](#14-mvp-scope--exclusions)
15. [Build Roadmap](#15-build-roadmap)
16. [Risks & Mitigations](#16-risks--mitigations)
17. [Success Metrics](#17-success-metrics)
18. [Open Questions](#18-open-questions)

---

## 1. Executive Summary

**Jack** is a cross-platform desktop application (Windows & macOS) built with Tauri 2.0 and Rust that acts as an AI-powered text transformation layer for any application on a user's computer.

Users select any text in any application — whether in Microsoft Excel, Google Docs, VS Code, Notepad, or a browser — press a configurable shortcut (default: `Ctrl+Alt+P`), and Jack intercepts the selected text, sends it to an AI model using a pre-configured "Skill" (a customizable system prompt), and injects the transformed result directly back into the same location — replacing the original text seamlessly.

Jack is sold as a SaaS product with token-based consumption pricing calibrated to the Indonesian market, with payment via Midtrans (GoPay, OVO, DANA, QRIS, Bank Transfer). The backend is a self-hosted Rust API (Axum) backed by PostgreSQL — no third-party BaaS (no Supabase, no Firebase).

---

## 2. Product Vision & Goals

### Vision

> "Jack makes every knowledge worker 10× faster by turning AI prompting into a single keystroke — invisible, instant, and always in context."

### Strategic Goals

| Goal | Metric | Timeframe |
|------|--------|-----------|
| Ship MVP | Beta live with 50 users | Month 2 |
| Token revenue | Rp 10.000.000/month GMV | Month 4 |
| Retention | 60% monthly active retention | Month 6 |
| Scale | 5.000 registered users | Month 8 |
| Marketplace | 100 community skills published | Month 10 |

### Design Principles

- **Invisible by default** — Jack should never get in the user's way. It lives in the system tray and only appears when invoked.
- **Speed over features** — every interaction from hotkey press to text replacement must feel instantaneous (<2s end-to-end on average).
- **Skill-first thinking** — the concept of Skills is the core differentiator. Make them easy to create, share, and discover.
- **Privacy respected** — users can opt out of all logging; a local Ollama mode sends zero data to external servers.
- **Indonesian-first pricing** — pricing, payment methods, and UI language must feel native to Indonesian users.

---

## 3. Target Users & Personas

### Persona 1 — Rina, Customer Service Agent (Primary)

- Age: 24 | Location: Jakarta | Role: CS Rep at e-commerce startup
- Uses Jack to rephrase customer complaints into polished, empathetic responses
- Types 200+ replies per day; Jack saves 30–40% of typing time
- Pays Rp 29.000/month on the Starter plan
- Pain point: Copy-pasting to ChatGPT, losing context, slow workflow

### Persona 2 — Budi, Accountant at SME (Primary)

- Age: 32 | Location: Surabaya | Role: Finance staff
- Uses Jack to auto-format Excel cell data, write financial narrative summaries
- Needs reliability and predictability — zero margin for hallucinated numbers
- Uses "Accountant" skill with strict output formatting rules
- Pain point: AI tools feel too generic; he needs domain-specific precision

### Persona 3 — Sari, Freelance Designer (Secondary)

- Age: 28 | Location: Bandung | Role: UI/UX designer
- Uses Jack to write copy in Figma/Notion, generate alt-text for assets, translate briefs
- Values aesthetics — she chose Jack partly because it looks beautiful
- Pays with OVO top-up tokens monthly
- Pain point: Switching between apps destroys her flow state

### Persona 4 — IT Team Lead, Mid-size Company (Future/B2B)

- Age: 38 | Location: Jakarta | Role: IT infrastructure manager
- Wants to deploy Jack across 15 team members with shared Skill library
- Needs admin dashboard, audit logs, and centralized billing
- Target of the Workspace feature (Post-MVP)

---

## 4. Market Context

### Problem

Knowledge workers in Indonesia spend significant time context-switching to AI chat tools (ChatGPT, Claude.ai) to rewrite, translate, summarize, or format text that already exists in their working document. This workflow is:

- Slow (copy → switch app → paste → prompt → copy → switch back → paste)
- Context-lossy (formatting, position lost)
- Expensive in attention and time

### Opportunity

No dedicated "in-context AI text replacement" desktop tool exists with:
- Indonesian-market pricing
- Local payment methods (GoPay, QRIS, OVO)
- Bahasa Indonesia UI option
- Skill templates tuned for Indonesian work culture

### Competitive Landscape

| Product | In-context replacement | Indonesian pricing | Custom skills | Self-hosted backend |
|---------|----------------------|--------------------|---------------|---------------------|
| Jack | ✅ | ✅ | ✅ | ✅ |
| Raycast AI | Partial (macOS only) | ❌ | Limited | ❌ |
| Copilot (MS) | Only in MS apps | ❌ | ❌ | ❌ |
| TextSoap | No AI | ❌ | ❌ | ❌ |
| ChatGPT desktop | ❌ | ❌ | GPTs only | ❌ |

---

## 5. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        USER MACHINE                          │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   JACK DESKTOP APP                    │   │
│  │              (Tauri 2.0 + Rust + React)               │   │
│  │                                                        │   │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  │   │
│  │  │  Global     │  │  Clipboard   │  │   Text      │  │   │
│  │  │  Hotkey     │→ │  Interceptor │→ │  Injector   │  │   │
│  │  │  Listener   │  │  (arboard)   │  │  (enigo)    │  │   │
│  │  │(global-     │  └──────┬───────┘  └─────────────┘  │   │
│  │  │  hotkey)    │         │                 ↑           │   │
│  │  └─────────────┘         ▼                 │           │   │
│  │                   ┌──────────────┐          │           │   │
│  │                   │  Skill       │          │           │   │
│  │                   │  Engine      │→ AI API  │           │   │
│  │                   │  (Rust)      │  Response│           │   │
│  │                   └──────────────┘          │           │   │
│  │                                             │           │   │
│  │  ┌──────────────────────────────────────────┘           │   │
│  │  │              React Frontend (WebView)                 │   │
│  │  │   Settings | Skills | History | Billing | Profile    │   │
│  │  └──────────────────────────────────────────────────────┘   │
│  │                                                        │   │
│  │  Local SQLite DB (history, skill cache, user prefs)   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS (JWT auth)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                     JACK BACKEND SERVER                      │
│                  (Axum / Rust — Self-hosted VPS)             │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │  Auth    │  │  Token   │  │  Skills  │  │  Billing   │  │
│  │  Service │  │  Ledger  │  │  API     │  │  (Midtrans)│  │
│  └──────────┘  └──────────┘  └──────────┘  └────────────┘  │
│                                                              │
│  ┌─────────────────────┐    ┌────────────────────────────┐  │
│  │   PostgreSQL 16      │    │     Redis 7 (sessions,     │  │
│  │   (primary store)    │    │     token cache, rate lmt) │  │
│  └─────────────────────┘    └────────────────────────────┘  │
│                                                              │
│  ┌─────────────────────┐    ┌────────────────────────────┐  │
│  │   SMTP (Resend.com)  │    │   AI Proxy Router          │  │
│  │   Email delivery     │    │   (Claude / GPT / Gemini)  │  │
│  └─────────────────────┘    └────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow — Core Prompt Loop

```
1. User selects text in any app (Excel, Word, browser, etc.)
2. User presses Ctrl+Alt+P (or custom hotkey)
3. Rust: global-hotkey fires → simulate Ctrl+C → read clipboard
4. Rust: identify active Skill (user-selected or default)
5. Rust: construct prompt = [skill.system_prompt + selected_text]
6. Rust: POST to Jack backend /api/v1/prompt (with JWT)
7. Backend: validate token balance → route to AI provider → stream response
8. Backend: deduct tokens → log usage → stream back to desktop
9. Rust: receive streamed response → write to clipboard → simulate Ctrl+V
10. Result replaces original selected text in the source application
11. Desktop: store interaction in local SQLite history
12. Desktop: update token balance display in tray
```

---

## 6. Tech Stack

### Desktop Application

| Layer | Technology | Version | Justification |
|-------|-----------|---------|---------------|
| Desktop framework | Tauri | 2.0 | Rust-native, tiny binary, cross-platform |
| Core logic | Rust | 1.78+ | Safety, performance, direct OS API access |
| Frontend UI | React + TypeScript | 18 / 5 | Component ecosystem, fast iteration |
| Styling | Tailwind CSS | 3.x | Utility-first, design-token friendly |
| Animation | Framer Motion | 11 | Spring physics, Apple-feel animations |
| Local DB | SQLite via sqlx | 0.7 | Embedded, zero config, fast reads |
| Hotkey | global-hotkey crate | 0.5 | Cross-platform global shortcut capture |
| Clipboard | arboard crate | 3 | Read/write clipboard on Win + Mac |
| Text injection | enigo crate | 0.2 | Simulate keyboard input cross-platform |
| State management | Zustand | 4 | Lightweight, no boilerplate |
| HTTP client | reqwest (Rust) | 0.12 | Async HTTP, streaming support |

### Backend Server

| Layer | Technology | Version | Justification |
|-------|-----------|---------|---------------|
| HTTP framework | Axum | 0.7 | Async-first, ergonomic, Rust-native |
| Database | PostgreSQL | 16 | ACID, relational, JSON support |
| ORM/query | SQLx | 0.7 | Compile-time verified queries |
| Cache / sessions | Redis | 7 | Fast token counters, session store |
| Auth | JWT (jsonwebtoken crate) | 9 | Stateless, scalable |
| Password hashing | Argon2 | 0.5 | Industry gold standard |
| Email | Resend.com API | — | Reliable transactional email, free tier |
| Payments | Midtrans API | v2 | GoPay, OVO, QRIS, VA, Credit Card |
| AI routing | Custom proxy | — | Multi-model support, cost tracking |
| Runtime | Tokio | 1.x | Async Rust runtime |
| Serialization | Serde + serde_json | — | Zero-overhead serialization |

### Infrastructure

| Component | Choice | Notes |
|-----------|--------|-------|
| VPS | IDCloudHost or Biznet Gio | Low latency to Indonesian users |
| Reverse proxy | Nginx | TLS termination, rate limiting |
| TLS | Let's Encrypt (Certbot) | Free, auto-renewing |
| CI/CD | GitHub Actions | Build, test, release per platform |
| Monitoring | Prometheus + Grafana | Self-hosted metrics |
| Log aggregation | Loki | Structured log storage |
| Backups | pg_dump → S3-compatible (Wasabi) | Daily automated backups |

---

## 7. Feature Specifications

---

### 7.1 Auth & User Management

#### 7.1.1 Registration

**Flow:**
1. User opens Jack → clicks "Create Account"
2. Enters: full name, email, password (min 8 chars, 1 uppercase, 1 number)
3. Backend creates user with `status = pending_verification`
4. Email sent with 6-digit OTP (expires in 15 minutes)
5. User enters OTP → status set to `active`
6. Trial tokens (20,000) auto-credited to account
7. App shows onboarding flow

**Validation rules:**
- Email: RFC 5322 compliant, uniqueness checked server-side
- Password: min 8 chars, at least 1 uppercase, 1 number, 1 special char
- Full name: 2–80 characters, no SQL injection
- OTP: 6 digits, single-use, 15-minute TTL, max 5 attempts before cooldown (30 min)

#### 7.1.2 Login

**Flow:**
1. Enter email + password
2. Backend validates → issues JWT access token (15 min TTL) + refresh token (30 days TTL, stored in HttpOnly cookie)
3. Refresh token stored in `user_sessions` table with device fingerprint
4. On app open, desktop silently refreshes token if expiring within 5 minutes
5. Failed login: max 10 attempts per 15 minutes per IP → temporary lock

**Token pair:**
- `access_token`: Short-lived JWT (15 min), contains `sub` (user_id), `email`, `plan`, `iat`, `exp`
- `refresh_token`: Long-lived opaque token (30 days), stored in Redis + PostgreSQL

> **Note:** `token_balance_snapshot` telah dihapus dari JWT payload karena bisa stale. Balance selalu diambil real-time dari `GET /billing/balance` atau dari SSE `done` event.

#### 7.1.3 Password Recovery

**Flow:**
1. User clicks "Forgot Password" → enters email
2. Backend sends reset link (UUID token, 1 hour TTL)
3. User clicks link → opens Jack app (deep link: `jack://reset?token=...`) or web fallback
4. User enters new password + confirm
5. All existing sessions invalidated on success
6. Confirmation email sent

**Security:** Reset tokens are single-use, hashed in DB (never stored plain), expired immediately after use.

#### 7.1.4 Profile Management

- Update display name
- Change email (requires OTP re-verification)
- Change password (requires current password)
- Upload avatar (JPEG/PNG, max 2MB, stored as base64 in PostgreSQL or object storage)
- Preferred language: Bahasa Indonesia / English
- Time zone setting (for billing cycle display)
- Delete account (soft-delete, 30-day grace period for data recovery)

#### 7.1.5 Session Management

- View active sessions (device name, OS, last active, location approximate)
- Revoke individual sessions
- "Revoke all other sessions" option
- Automatic logout on idle > 7 days (configurable)

---

### 7.2 Token Economy

#### 7.2.1 Token Model

Jack uses a token-based consumption model. Tokens are consumed per AI prompt based on input + output token count (mirroring the underlying model's pricing, with a markup).

**Token conversion:**
- 1 Jack Token ≈ 1 AI model token (approximate; exact rate may vary per model)
- Token deduction formula: `tokens_used = input_tokens + output_tokens`
- Displayed to user in estimated IDR cost before confirming large prompts

#### 7.2.2 Trial Allocation

| Attribute | Value |
|-----------|-------|
| Trial tokens | 50,000 |
| Trial duration | No expiry (until consumed) |
| Model access | Standard (Claude Haiku / GPT-mini equivalent) |
| Features | Full feature access |
| Credit card required | No |

#### 7.2.3 Token Balance Management

- Real-time balance displayed in system tray icon
- Low-balance warning at 2,000 tokens remaining (toast notification)
- Critical warning at 500 tokens remaining
- Auto-topup option: configure threshold + auto-purchase amount
- Token history: detailed log of every consumption event

---

### 7.3 Global Hotkey & Text Interception

This is the core technical differentiator of Jack.

#### 7.3.1 Default Hotkeys

| Action | Default Shortcut | Description |
|--------|-----------------|-------------|
| Trigger active Skill | `Ctrl+Alt+P` | Primary action |
| Open Skill Switcher | `Ctrl+Alt+J` | Show floating skill selector HUD |
| Open Jack window | `Ctrl+Alt+O` | Bring main window to focus |
| Cycle to next Skill | `Ctrl+Alt+]` | Quickly switch skills |
| Cycle to previous Skill | `Ctrl+Alt+[` | Quickly switch skills |
| Show prompt preview | `Ctrl+Alt+,` | See what will be sent before submitting |
| Repeat last prompt | `Ctrl+Alt+R` | Re-run last used skill on new selection |

All hotkeys are fully customizable (see 7.7).

#### 7.3.2 Text Interception Flow (Technical)

```rust
// Pseudocode — Rust implementation

async fn on_hotkey_fired(skill_id: Uuid) {
    // Step 1: Save current clipboard
    let previous_clipboard = clipboard::read().unwrap_or_default();

    // Step 2: Simulate Ctrl+C to copy selected text
    enigo::key_sequence([Key::Control, Key::C]);

    // Step 3: Polling untuk menunggu OS update clipboard (mengganti fixed 80ms sleep)
    // Ini lebih reliable untuk aplikasi berat seperti Excel/Word (bisa butuh 200-500ms)
    let selected_text = wait_for_clipboard_change(&previous_clipboard, 500).await;

    let selected_text = match selected_text {
        Some(text) => text,
        None => {
            notify::show_error("Tidak ada teks yang dipilih");
            return;
        }
    };

    // Step 4: Load skill
    let skill = skills::get_by_id(skill_id);

    // Step 5: Show loading indicator (processing-pill window)
    processing_pill::show("JACK sedang memproses...");

    // Step 6: Send to backend (streaming)
    let result = api::prompt(PromptRequest {
        text: selected_text,
        skill_system_prompt: skill.system_prompt,
        model: skill.model,
        temperature: skill.temperature,
        max_tokens: skill.max_output_tokens,
    }).await;

    // Step 7: Write result to clipboard
    clipboard::write(result.text);

    // Step 8: Simulate Ctrl+V to paste result
    enigo::key_sequence([Key::Control, Key::V]);

    // Step 9: Restore previous clipboard content (500ms delay)
    tokio::time::sleep(Duration::from_millis(500)).await;
    clipboard::write(previous_clipboard);

    // Step 10: Log to local SQLite
    history::insert(HistoryEntry { input: selected_text, output: result.text, skill_id, tokens_used: result.tokens });

    processing_pill::hide();
    tray::update_token_balance(result.remaining_tokens);
}

/// Polling clipboard sampai berubah atau timeout
async fn wait_for_clipboard_change(previous: &str, timeout_ms: u64) -> Option<String> {
    let start = std::time::Instant::now();
    loop {
        tokio::time::sleep(Duration::from_millis(20)).await;
        let current = clipboard::read().unwrap_or_default();
        if current != previous && !current.is_empty() {
            return Some(current);
        }
        if start.elapsed().as_millis() > timeout_ms as u128 {
            return None; // timeout
        }
    }
}
```

#### 7.3.3 Conflict Detection

- On startup, Jack detects if a registered hotkey is already in use by another application
- User is warned with suggestion to remap
- Hotkey registration failure is handled gracefully (app still launches, hotkey feature disabled with notification)

#### 7.3.4 Skill Switcher HUD

- Activated by `Ctrl+Alt+J`
- Floating panel appears near cursor (not center screen)
- Shows list of skills with icons, press number key (1–9) or click to select
- Fades out after 5 seconds of inactivity
- Remembers last HUD position per screen
- Supports mouse and keyboard navigation

---

### 7.4 Skills System

Skills are the core customization unit in Jack. A Skill is a named, reusable AI configuration that defines how Jack transforms selected text.

#### 7.4.1 Skill Schema

```typescript
interface Skill {
  id: string;               // UUID
  user_id: string;          // Owner
  name: string;             // Display name (max 40 chars)
  description: string;      // Short description (max 120 chars)
  icon: string;             // Emoji or icon identifier
  color: string;            // Hex color for visual differentiation
  system_prompt: string;    // The AI instruction (max 4000 chars)
  model: AIModel;           // Which AI model to use
  temperature: number;      // 0.0–2.0 (default: 0.7)
  max_output_tokens: number; // 100–4000 (default: 1000)
  hotkey: string | null;    // Custom keyboard shortcut for this skill
  is_template: boolean;     // Created from template?
  template_id: string | null; // Source template if derived
  output_format: OutputFormat; // plain_text | markdown | bullet_list | json | table
  context_window: ContextWindow; // selected_only | include_surrounding_paragraph
  is_active: boolean;       // Shown in switcher
  is_pinned: boolean;       // Pinned to top of switcher list
  created_at: DateTime;
  updated_at: DateTime;
}
```

#### 7.4.2 Built-in Template Skills

Jack ships with the following pre-built Skills that users can clone and customize:

| Template | Icon | System Prompt Summary | Ideal For |
|----------|------|-----------------------|-----------|
| Customer Service | 🎧 | Rephrase as warm, empathetic, professional customer response | CS agents, support teams |
| Accountant | 📊 | Format financial data precisely, use Indonesian accounting conventions | Finance staff |
| Designer | 🎨 | Generate UX copy, alt-text, design briefs | UI/UX designers |
| IT Support | 💻 | Technical reply, clear steps, jargon-free | IT helpdesk |
| Legal Draft | ⚖️ | Formal Indonesian legal language, contract clause style | Paralegals, HR |
| Marketing Copy | 📣 | Persuasive, brand-aware, CTA-focused | Marketing teams |
| Translator EN→ID | 🌐 | Translate to natural Bahasa Indonesia | All users |
| Translator ID→EN | 🌐 | Translate to professional English | All users |
| Summarizer | 📝 | Condense to 3–5 bullet points | Researchers, analysts |
| Email Formatter | ✉️ | Rewrite as professional business email | Office workers |
| Code Commenter | 💬 | Add clear inline code comments | Developers |
| Grammar Fixer | ✍️ | Fix grammar and spelling, preserve meaning | All users |
| Simplifier | 🧩 | Rewrite in simple, clear language | Content writers |
| HR Response | 👥 | Professional HR reply tone | HR teams |
| Meeting Notes | 📋 | Format raw notes into structured meeting minutes | Team leads |
| Social Media | 📱 | Rewrite as engaging social post (Twitter/IG/LinkedIn) | Social managers |

#### 7.4.3 Skill CRUD Operations

**Create:**
- From scratch (empty form)
- Clone from template
- Clone from existing personal skill
- Import from `.jackskill` JSON file

**Read:**
- Skill library view (grid/list toggle)
- Filter by category, model, most used
- Search by name/description
- Preview skill: shows sample system prompt in formatted view

**Update:**
- Inline edit all fields
- Version history: last 10 versions of system_prompt stored locally

**Delete:**
- Soft delete with 7-day recovery period
- Cannot delete if skill is assigned as default or to an active hotkey

#### 7.4.4 Skill Chaining (MVP+)

Users can chain multiple skills sequentially. The output of Skill A becomes the input of Skill B.

```
Example chain: "Professional Email Chain"
  Step 1: Grammar Fixer → clean the text
  Step 2: Translator ID→EN → translate
  Step 3: Email Formatter → format as email
```

Token cost = sum of all steps.

---

### 7.5 AI Prompt Engine

#### 7.5.1 Model Support

| Model | Provider | Quality | Speed | Token Cost (relative) |
|-------|----------|---------|-------|-----------------------|
| Claude Haiku | Anthropic | Good | Fast | 1× |
| Claude Sonnet | Anthropic | Excellent | Medium | 4× |
| GPT-4o Mini | OpenAI | Good | Fast | 1× |
| GPT-4o | OpenAI | Excellent | Medium | 5× |
| Gemini Flash | Google | Good | Very Fast | 0.8× |
| Local (Ollama) | Self-hosted | Variable | Variable | 0× (no token cost) |

Default model for all plans: Claude Haiku.  
Pro+ plans can access Claude Sonnet and GPT-4o.

#### 7.5.2 Streaming

- All AI responses are streamed character by character from the server to the desktop.
- The desktop displays a floating streaming indicator (which does not block the source app).
- Users can cancel mid-stream (using the Escape key) — partial results are discarded, and tokens are partially refunded (output only).
- The streamed result is written to the clipboard only upon stream completion.

#### 7.5.3 Prompt Preview Mode

Before submission, user can press `Ctrl+Alt+,` to open a preview panel showing:
- The selected text (input)
- The active Skill's system prompt
- Estimated token cost
- Model to be used
- Confirm / Cancel buttons

#### 7.5.4 Context Window Options

Per skill, users can configure how much context is sent:

- **Selected only** (default): Only the highlighted text is sent
- **Surrounding paragraph**: Automatically includes 1 paragraph above and below the selection for context (useful for translation, tone-matching)
- **Full document** (Pro only): Sends entire clipboard content (useful for summarization of full documents — capped at 8,000 tokens)

---

### 7.6 Prompt History & Audit Log

#### 7.6.1 Local History (SQLite)

Every prompt interaction is stored locally in `~/.jack/history.db`:

```sql
CREATE TABLE history (
  id TEXT PRIMARY KEY,
  skill_id TEXT,
  skill_name TEXT,
  input_text TEXT,
  output_text TEXT,
  tokens_used INTEGER,
  model TEXT,
  source_app TEXT,  -- detected active app at time of trigger
  created_at DATETIME
);
```

#### 7.6.2 History UI

- Searchable by keyword (across input and output)
- Filterable by skill, date range, app
- Expandable rows showing full input/output
- "Re-apply" button: re-run same skill on same input
- "Copy output" button
- "Export as CSV/JSON" option
- Configurable retention: 7 days / 30 days / 90 days / forever

#### 7.6.3 Privacy Mode

- Per-session toggle: "No logging mode" — history is never written to disk
- Retroactive delete: "Delete all history" with confirmation
- Automatic redaction option: strip detected PII before storing (regex-based: emails, NIK, phone numbers)

#### 7.6.4 Server-side Usage Log (Billing)

Backend stores minimal usage data for billing and abuse detection:

```sql
CREATE TABLE usage_log (
  id UUID PRIMARY KEY,
  user_id UUID,
  tokens_in INTEGER,
  tokens_out INTEGER,
  model VARCHAR(50),
  skill_id UUID,
  created_at TIMESTAMPTZ
  -- No input/output text stored server-side
);
```

---

### 7.7 Settings & Customization

#### 7.7.1 General Settings

| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| Launch at startup | Toggle | On | Add to system startup |
| Show in dock/taskbar | Toggle | Off | Hide from taskbar, tray only |
| Language | Select | Auto-detect | EN / ID |
| Theme | Select | Dark | **Dark only** (Light mode akan tersedia di update mendatang) |
| Hotkey injection delay (ms) | Slider | 80 | Tune for slow apps (e.g. Word) |
| Auto-clear clipboard after inject | Toggle | On | Security: clear after 5s |
| Show token cost before submit | Toggle | Off | Preview token usage |
| Default skill | Select | — | Skill to use when no other is active |

#### 7.7.2 Hotkey Manager

- Dedicated "Hotkeys" settings page
- Global hotkeys: listed with current mapping, click to re-record
- Per-Skill hotkeys: each skill can have its own dedicated shortcut
- Conflict detection: warns if shortcut already registered
- Import/export hotkey config as JSON
- "Reset to defaults" button

#### 7.7.3 App Detection (Advanced)

- Jack can detect which application is currently in focus
- Per-app default skill: e.g., "When in Excel, default to Accountant skill"
- Configured via a simple app-to-skill mapping table in Settings

```
Excel.exe → Accountant
WINWORD.EXE → Grammar Fixer
chrome.exe → Translator EN→ID
```

#### 7.7.4 Notification Settings

| Notification | Default | Configurable |
|-------------|---------|-------------|
| Prompt success | Silent (tray flash) | Yes |
| Prompt error | Toast | Yes |
| Low token balance | Toast | Yes |
| Payment success | Toast | Yes |
| New Jack update available | Toast | Yes |
| Daily usage summary | Off | Yes |

---

### 7.8 Billing & Payments

#### 7.8.1 Plans

| Plan | Monthly Price | Tokens/Month | Models Available | Features |
|------|--------------|-------------|-----------------|---------|
| Trial | Free | 50,000 (one-time) | Haiku / GPT-mini | All MVP features |
| Starter | Rp 29.000 | 200,000 | Haiku / GPT-mini | All MVP features |
| Pro | Rp 99.000 | 1,000,000 | All models | + Skill Chaining, Full Doc context, BYOK (Bring Your Own Key) |
| Pro Team | Rp 99.000 + Rp 25.000/seat | 1,000,000 (bersama) | All models | + Shared workspace, upsell path ke Business |
| Business | Rp 299.000 | 5,000,000 | All models + priority | + Workspace (5 seats), Analytics |
| Enterprise | Custom | Custom | Custom | + Custom seats, SLA, custom skills |

Tokens do not roll over to the next month. Unused tokens expire at billing cycle end.

#### 7.8.2 Token Top-up (Pay-as-you-go)

Available on all plans in addition to monthly allocation:

| Top-up Pack | Price | Tokens |
|-------------|-------|--------|
| Paket Mini | Rp 15.000 | 100,000 |
| Paket Standar | Rp 35.000 | 300,000 |
| Paket Plus | Rp 75.000 | 750,000 |
| Paket Jumbo | Rp 150.000 | 2,000,000 |

Top-up tokens do not expire (permanent balance, separate from subscription allocation).

#### 7.8.3 Payment Methods (Midtrans)

- GoPay
- OVO
- DANA
- ShopeePay
- QRIS (all e-wallets)
- Virtual Account (BCA, Mandiri, BNI, BRI, Permata)
- Credit / Debit Card (Visa, Mastercard)
- Indomaret / Alfamart (convenience store)

#### 7.8.4 Billing Flow

```
1. User selects plan or top-up pack
2. Jack opens Midtrans payment page (in-app WebView or browser)
3. User completes payment
4. Midtrans sends webhook to Jack backend
5. Backend verifies webhook signature (Midtrans notification key)
6. On success: credit tokens to user account, create invoice record
7. Email invoice sent to user
8. Desktop app receives token balance update via polling or WebSocket
```

#### 7.8.5 Auto-Topup

- User sets a threshold (e.g., when balance drops below 5,000 tokens)
- Jack automatically purchases configured pack using saved payment method
- Notification sent before and after auto-topup
- Requires user to save a payment method (Midtrans tokenization for cards; e-wallet linking)
- Can disable auto-topup at any time

#### 7.8.6 Invoices & Billing History

- Downloadable PDF invoices (NPWP field for Indonesian businesses)
- Billing history: list of all transactions with date, amount, method, status
- Subscription management: upgrade, downgrade, cancel
- Cancellation: immediately downgrades to trial limits, no refund for partial months (stated clearly in ToS)

---

### 7.9 UI / UX Design System

#### 7.9.1 Design Philosophy

Jack's interface is inspired by Apple's Human Interface Guidelines but executed in dark mode with a distinct character:

- **Frosted glass panels** with subtle backdrop blur
- **Monochromatic dark base** (near-black, not pure black): `#0A0A0B` background
- **Single accent color**: Electric blue `#007AFF` (mirroring Apple's system blue)
- **Sharp micro-contrasts**: borders at 1px `rgba(255,255,255,0.08)`
- **Spring animations**: all transitions use spring physics (stiffness: 300, damping: 30)
- **SF Pro equivalent**: use `system-ui` on macOS (renders SF Pro), `Segoe UI Variable` on Windows
- **Icon set**: SF Symbols on macOS, Lucide Icons on Windows (matched set)

#### 7.9.2 Color Tokens

```css
:root {
  /* Backgrounds */
  --bg-base:         #0A0A0B;
  --bg-elevated:     #141415;
  --bg-overlay:      rgba(20, 20, 21, 0.85);
  --bg-glass:        rgba(255, 255, 255, 0.04);

  /* Borders */
  --border-subtle:   rgba(255, 255, 255, 0.06);
  --border-default:  rgba(255, 255, 255, 0.10);
  --border-strong:   rgba(255, 255, 255, 0.18);

  /* Text */
  --text-primary:    rgba(255, 255, 255, 0.92);
  --text-secondary:  rgba(255, 255, 255, 0.55);
  --text-tertiary:   rgba(255, 255, 255, 0.30);
  --text-disabled:   rgba(255, 255, 255, 0.20);

  /* Accent */
  --accent:          #007AFF;
  --accent-hover:    #0A84FF;
  --accent-muted:    rgba(0, 122, 255, 0.15);

  /* Status */
  --success:         #30D158;
  --warning:         #FF9F0A;
  --error:           #FF453A;
  --info:            #5AC8FA;

  /* Tray indicator states */
  --tray-idle:       rgba(255,255,255,0.4);
  --tray-loading:    #007AFF;
  --tray-success:    #30D158;
  --tray-error:      #FF453A;
}
```

#### 7.9.3 Key Screens

**Main Window (Settings Hub)**
- Sidebar navigation: Skills | History | Billing | Settings | Profile
- Content area right
- Compact window: 900×620px minimum
- Resizable with minimum constraints
- Remembers last size and position per display

**Skill Editor**
- Full-screen modal (no navigation sidebar)
- Split view: config left, live preview right
- Live preview shows how the skill would transform sample text
- Model selector with cost indicator
- System prompt textarea with character counter

**Skill Switcher HUD (floating)**
- Appears near cursor position on `Ctrl+Alt+J`
- Dark frosted glass pill-shaped container
- Vertical list of skills with keyboard shortcuts (1–9)
- Type to filter instantly
- Escape to dismiss

**Token Balance Widget (Tray Popover)**
- Click tray icon → popover appears
- Shows: balance, plan name, renewal date (or "Top-up" CTA for trial)
- "Top-up" and "Manage plan" quick links
- Recent usage sparkline (7-day)

**Onboarding (First Launch)**
- 5-step wizard:
  1. Welcome + account creation/login
  2. Install system permission (Accessibility API on macOS, no special perm on Windows)
  3. Test the hotkey (live demo on a sample text)
  4. Choose your first skill
  5. Done — go to main app
- Skippable after step 2

#### 7.9.4 macOS-Specific

- Menu bar icon (not dock icon by default)
- Native macOS Accessibility permission prompt (required for text injection via `enigo`)
- Respect system Dark/Light mode unless overridden by user
- Use `NSVisualEffectView` (via Tauri's native webview layer) for glass panels where possible
- Supports Retina displays natively

#### 7.9.5 Windows-Specific

- System tray icon in notification area
- No special permissions required
- Windows 10 1903+ required (for DX11 WebView2 support)
- Mica/Acrylic background on Windows 11 via WinUI-style CSS

---

### 7.10 Notifications & Feedback

#### 7.10.1 Toast Notifications

Shown in bottom-right corner (macOS: top-right per HIG):

- **Success**: "✓ Done — 245 tokens used" (auto-dismiss 2s)
- **Error**: "✗ Could not connect to Jack server" (manual dismiss)
- **Warning**: "⚠ Only 1,842 tokens remaining"
- **Info**: "Jack v2.1.0 is available — click to update"

Configurable density: Minimal (tray flash only) / Normal (toast) / Verbose (toast + sound)

#### 7.10.2 Tray Icon States

| State | Icon Appearance |
|-------|----------------|
| Idle, logged in | White J icon, 40% opacity |
| Processing prompt | Animated spinner overlay |
| Success | Brief green flash |
| Error | Brief red flash |
| Low tokens | Orange dot badge |
| Logged out | Grey J icon |
| No internet | Yellow warning dot |

---

### 7.11 Auto-Updater

- Built on Tauri's built-in updater (`tauri-plugin-updater`)
- Update channel: Stable / Beta (configurable)
- Update check frequency: daily on app launch
- Silent background download, user prompted to install on next restart
- Delta updates where possible (smaller download)
- Rollback: keep previous version in `~/.jack/versions/` for 1 update cycle
- Update notes shown in-app before install

**Release artifacts (GitHub Actions builds):**
- `jack_x.x.x_windows_x64.msi`
- `jack_x.x.x_windows_x64_portable.exe`
- `jack_x.x.x_macos_universal.dmg` (arm64 + x86_64 universal binary)

---

### 7.12 Local / Privacy Mode

For users who need zero data egress:

- **Ollama integration**: Point Jack to a local Ollama instance (`http://localhost:11434`)
- Supported Ollama models: Llama 3.1, Mistral, Phi-3, Gemma 2
- Local mode indicator: purple shield icon in tray
- History stored locally only (always, regardless of mode)
- No token consumption in local mode (skill still works, billing bypassed)
- Note: Performance depends on user hardware; not officially supported but documented

---

### 7.13 Team & Workspace (Post-MVP — Phase 2)

- Workspace: shared container with up to N seats
- Shared Skill Library: workspace admin can push skills to all members
- Token pool: workspace has shared token balance distributed among members
- Admin dashboard: usage per member, token burn rate, popular skills
- SSO: SAML 2.0 for Enterprise plan
- Role types: Admin, Member, Viewer

---

### 7.14 Skill Marketplace (Post-MVP — Phase 3)

- Community-published Skills with ratings and downloads
- Verified badges for curated, high-quality skills
- Publisher profiles (individual creators earn revenue share — 70/30)
- Skill bundles (e.g., "Complete Customer Service Pack — 8 skills")
- Rating system (1–5 stars + written reviews)
- Abuse reporting and moderation queue
- Paid skills (one-time purchase or included in Pro+ plan)

---

## 8. Database Schema

### PostgreSQL (Server-side)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  email_verified BOOLEAN DEFAULT false,
  full_name VARCHAR(80) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,  -- Argon2id
  avatar_url TEXT,
  language VARCHAR(10) DEFAULT 'id',
  timezone VARCHAR(50) DEFAULT 'Asia/Jakarta',
  status VARCHAR(20) DEFAULT 'pending_verification',
  plan VARCHAR(20) DEFAULT 'trial',
  plan_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ  -- soft delete
);

-- Token ledger
CREATE TABLE token_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  amount INTEGER NOT NULL,  -- positive = credit, negative = debit
  balance_after INTEGER NOT NULL,
  reason VARCHAR(50),  -- 'trial_grant' | 'subscription_renewal' | 'topup' | 'prompt_usage' | 'refund'
  reference_id UUID,  -- payment_id or usage_log_id
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Usage log (billing, no content stored)
CREATE TABLE usage_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  tokens_in INTEGER NOT NULL,
  tokens_out INTEGER NOT NULL,
  model VARCHAR(50) NOT NULL,
  skill_template_id UUID,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Sessions (refresh tokens)
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  token_hash VARCHAR(255) NOT NULL,  -- hashed refresh token
  device_name VARCHAR(100),
  os VARCHAR(50),
  ip_address INET,
  last_active_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Email verification OTPs
CREATE TABLE email_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  otp_hash VARCHAR(255) NOT NULL,
  type VARCHAR(30) NOT NULL,  -- 'registration' | 'email_change' | 'password_reset'
  attempts INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Subscriptions
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  plan VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,  -- 'active' | 'cancelled' | 'expired' | 'paused'
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  midtrans_subscription_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  amount_idr INTEGER NOT NULL,
  tokens_credited INTEGER NOT NULL,
  payment_method VARCHAR(50),
  midtrans_order_id VARCHAR(100) UNIQUE,
  midtrans_transaction_id VARCHAR(100),
  status VARCHAR(20) DEFAULT 'pending',  -- 'pending' | 'success' | 'failed' | 'refunded'
  type VARCHAR(20),  -- 'subscription' | 'topup'
  invoice_pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Skill templates (server-managed)
CREATE TABLE skill_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(40) NOT NULL,
  description VARCHAR(120),
  category VARCHAR(50),
  icon VARCHAR(10),
  system_prompt TEXT NOT NULL,
  default_model VARCHAR(50),
  default_temperature DECIMAL(3,2),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### SQLite (Client-side, `~/.jack/data.db`)

```sql
-- Local skill library
CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,              -- Lucide icon name string ("headphones", "pencil", dll)
  color TEXT,            -- Hex color (#007AFF, #30D158, dll)
  system_prompt TEXT NOT NULL,
  model TEXT DEFAULT 'claude-haiku',
  temperature REAL DEFAULT 0.7,
  max_output_tokens INTEGER DEFAULT 1000,
  hotkey TEXT,
  output_format TEXT DEFAULT 'plain_text',
  context_window TEXT DEFAULT 'selected_only',
  is_active INTEGER DEFAULT 1,
  is_pinned INTEGER DEFAULT 0,
  is_template INTEGER DEFAULT 0,
  template_id TEXT,
  schema_version INTEGER DEFAULT 1,  -- untuk migrasi saat app update
  use_count INTEGER DEFAULT 0,
  last_used_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Prompt history
CREATE TABLE history (
  id TEXT PRIMARY KEY,
  skill_id TEXT,
  skill_name TEXT,
  input_text TEXT NOT NULL,
  output_text TEXT NOT NULL,
  tokens_used INTEGER,
  model TEXT,
  source_app TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Index untuk performa search (wajib ditambahkan)
CREATE INDEX idx_history_created_at ON history(created_at DESC);
CREATE INDEX idx_history_skill_id ON history(skill_id);

-- Full-text search menggunakan FTS5
CREATE VIRTUAL TABLE history_fts USING fts5(
    input_text, output_text, skill_name,
    content=history, content_rowid=rowid
);

CREATE TRIGGER history_ai AFTER INSERT ON history BEGIN
    INSERT INTO history_fts(rowid, input_text, output_text, skill_name)
    VALUES (new.rowid, new.input_text, new.output_text, new.skill_name);
END;

-- App-to-skill mapping
CREATE TABLE app_skill_mapping (
  id TEXT PRIMARY KEY,
  app_process_name TEXT NOT NULL UNIQUE,
  skill_id TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Local settings (key-value)
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);
```

---

## 9. API Specification

Base URL: `https://api.hijack.id/api/v1`

All authenticated endpoints require `Authorization: Bearer {access_token}` header.

### Auth Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | None | Register new user |
| POST | `/auth/verify-otp` | None | Verify email OTP |
| POST | `/auth/login` | None | Login, get tokens |
| POST | `/auth/refresh` | Refresh cookie | Refresh access token |
| POST | `/auth/logout` | Bearer | Logout, revoke session |
| POST | `/auth/forgot-password` | None | Send reset email |
| POST | `/auth/reset-password` | None | Reset password with token |

### User Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/user/me` | Bearer | Get current user profile |
| PATCH | `/user/me` | Bearer | Update profile |
| DELETE | `/user/me` | Bearer | Request account deletion |
| GET | `/user/sessions` | Bearer | List active sessions |
| DELETE | `/user/sessions/{id}` | Bearer | Revoke a session |
| DELETE | `/user/sessions` | Bearer | Revoke all sessions |

### Token & Billing Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/billing/balance` | Bearer | Get token balance |
| GET | `/billing/usage` | Bearer | Usage history (paginated) |
| GET | `/billing/payments` | Bearer | Payment history |
| POST | `/billing/topup` | Bearer | Initiate top-up (returns Midtrans token) |
| POST | `/billing/subscribe` | Bearer | Subscribe to plan |
| DELETE | `/billing/subscribe` | Bearer | Cancel subscription |
| GET | `/billing/plans` | None | List available plans |
| POST | `/billing/webhook/midtrans` | HMAC | Midtrans payment webhook |

### Prompt Endpoint

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/prompt` | Bearer | Submit prompt, stream response |

**POST `/prompt` — Request:**
```json
{
  "text": "selected text content",
  "system_prompt": "You are a customer service agent...",
  "model": "claude-haiku-3-5",
  "temperature": 0.7,
  "max_tokens": 1000,
  "output_format": "plain_text"
}
```

**POST `/prompt` — Response (SSE stream):**
```
data: {"type":"chunk","content":"Terima kasih"}
data: {"type":"chunk","content":" atas"}
data: {"type":"done","tokens_in":45,"tokens_out":87,"remaining_balance":19868}
```

### Skills Endpoints (Server-side templates only)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/skills/templates` | Bearer | Get all skill templates |
| GET | `/skills/templates/{id}` | Bearer | Get single template |

Note: User's personal skills are stored client-side in SQLite only. This keeps latency low and eliminates a sync layer for MVP.

---

## 10. Security Requirements

### Authentication & Session Security

- Passwords hashed with Argon2id (memory: 64MB, iterations: 3, parallelism: 4)
- JWT signed with RS256 (asymmetric) — private key on server only
- Refresh tokens: SHA-256 hashed before storage, never logged plain
- OTP: CSPRNG-generated 6-digit code, hashed in DB, max 5 attempts, 15-min TTL
- Session binding: refresh tokens tied to device fingerprint (User-Agent + IP subnet)

### Transport Security

- All API communication over TLS 1.3 minimum
- HSTS preloading enabled
- Certificate pinning in desktop app (Tauri allowed hosts config)
- API key / JWT never stored in plaintext on disk — keychain on macOS, Windows Credential Manager on Windows (via Tauri's `keyring` plugin)

### Input Validation & Injection

- All API inputs validated with Rust's `validator` crate
- SQL queries via SQLx (compile-time verified, parameterized — no string concatenation)
- Skill system prompts sanitized: strip null bytes, limit to 4000 chars
- Selected text is treated as untrusted user content — never interpolated unsafely into SQL

### Rate Limiting (Redis-backed)

| Endpoint | Limit |
|----------|-------|
| POST `/auth/login` | 10 req / 15 min per IP |
| POST `/auth/register` | 5 req / hour per IP |
| POST `/auth/verify-otp` | 5 attempts / OTP |
| POST `/prompt` | 60 req / min per user |
| POST `/billing/topup` | 10 req / hour per user |

### Data Privacy

- Server-side: prompt text never stored (only token counts)
- Client-side: history stored locally in SQLite, user controls retention
- Clipboard content automatically cleared from clipboard 5 seconds after injection
- GDPR/UU PDP (Indonesian Personal Data Protection Law) compliant design
- DPA available for Business/Enterprise customers

### Dependency Security

- `cargo audit` runs in CI on every PR
- `npm audit` for React dependencies
- Dependabot enabled on GitHub repository
- SBOM (Software Bill of Materials) generated per release

---

## 11. Performance Requirements

| Metric | Target | Notes |
|--------|--------|-------|
| App cold start | < 1.5s | Tauri binary, no heavy splash |
| Hotkey response to clipboard read | < 120ms | OS round-trip |
| API round-trip (prompt, P50) | < 1.8s | Haiku model, 200-token input |
| First token streamed | < 800ms | Time-to-first-byte for stream |
| Full replacement (P90) | < 3.5s | Including inject |
| Token balance update | < 500ms after prompt | Via streaming done event |
| App memory footprint | < 80MB RAM | Tauri + WebView idle |
| App binary size | < 15MB | Compressed installer |
| API server uptime | 99.5% monthly | Excluding planned maintenance |
| Database backup RTO | < 30 min | Restore from Wasabi backup |

---

## 12. Platform Support

### Desktop

| Platform | Version | Architecture | Notes |
|----------|---------|-------------|-------|
| Windows | 10 1903+ | x64 | WebView2 required (auto-installed) |
| Windows | 11 | x64, arm64 | Mica effect enabled |
| macOS | 13 (Ventura)+ | Apple Silicon (arm64) | Primary target |
| macOS | 13 (Ventura)+ | Intel (x86_64) | Universal binary |
| macOS | 12 (Monterey) | Both | Best-effort support |

Linux is explicitly out of scope for MVP.

### API Server

- Ubuntu 22.04 LTS (VPS)
- Minimum: 2 vCPU, 4GB RAM, 40GB SSD
- Recommended: 4 vCPU, 8GB RAM, 80GB SSD (for 1,000+ active users)

---

## 13. Monetization & Pricing

### Pricing Strategy

Pricing is calibrated to Indonesian purchasing power parity. The Starter plan (Rp 29.000/month ≈ USD 1.80) is positioned below the psychological "lunch price" barrier for Indonesian office workers.

### Revenue Model

- **Primary**: Monthly subscription recurring revenue
- **Secondary**: Token top-up (one-time, no expiry)
- **Future**: Skill marketplace revenue share (30% platform cut)
- **Future**: Team/Workspace seat licenses

### Token Economics

| Input | Cost per 1M tokens (IDR) | Notes |
|-------|------------------------|-------|
| Claude Haiku | ~Rp 3.000 | Anthropic wholesale |
| GPT-4o Mini | ~Rp 2.500 | OpenAI wholesale |
| Jack sells at | ~Rp 7.500 per 1M | ~2.5× markup |

This provides healthy margin while keeping pricing below raw API self-use complexity cost for non-developers.

### Subscription Billing Cycle

- Monthly billing (no annual plan at MVP)
- Billing date: anniversary of subscription start
- Proration: upgrade mid-cycle is prorated; downgrade takes effect next cycle
- Grace period: 3 days after failed payment before account restricted

---

## 14. MVP Scope & Exclusions

### In Scope (MVP)

- User registration, login, email verification, password recovery
- Trial token grant (50,000) — naik dari 20.000 untuk "aha moment" yang cukup
- Referral program sederhana: +30.000 token per referral berhasil (referer), +10.000 token bonus (referee)
- Global hotkey capture (Windows + macOS)
- Text selection → clipboard polling (bukan fixed sleep) → AI prompt → text inject flow
- Skills CRUD (local SQLite, no sync)
- 16 template skills
- Skill Switcher HUD dengan boundary detection
- Processing pill sebagai Tauri window always-on-top terpisah
- Per-app default skill mapping
- Custom hotkeys per skill
- Prompt history (local) dengan SQLite FTS5 search index
- Token balance display dengan human-readable estimate
- Midtrans payment (top-up + Starter/Pro subscription)
- Tray icon dengan states (termasuk offline/warning dot)
- Offline detection: health check setiap 30s, notifikasi instant saat offline
- Apple-inspired dark mode UI (dark mode only — light mode post-MVP)
- Auto-updater
- macOS + Windows builds via GitHub Actions
- Tauri CSP configuration untuk keamanan WebView

### Explicitly Excluded from MVP

- Linux support
- Skill Chaining
- Skill Marketplace
- Team / Workspace features
- Full document context mode
- Ollama local mode (documented, unsupported)
- Mobile app
- Browser extension
- Annual billing
- Custom AI model endpoints (user-provided API keys — Phase 2)
- Analytics dashboard
- SAML/SSO

---

## 15. Build Roadmap

### Phase 0 — Foundation (Week 1)
- [ ] Tauri 2.0 project scaffold (React + TypeScript + Tailwind)
- [ ] Rust workspace structure (desktop + server crates)
- [ ] PostgreSQL schema migration setup (SQLx migrate)
- [ ] GitHub Actions CI pipeline (lint, test, build)
- [ ] Design system: color tokens, typography, base components

### Phase 1 — Core Loop (Week 2–3)
- [ ] Global hotkey capture (Rust: `global-hotkey`)
- [ ] Clipboard read/write (Rust: `arboard`)
- [ ] Text injection (Rust: `enigo`)
- [ ] Hardcoded prompt test (no auth, direct API call)
- [ ] Streaming response handler
- [ ] Tray icon with loading state

### Phase 2 — Auth & User System (Week 4–5)
- [ ] Axum server: register, login, refresh, logout endpoints
- [ ] JWT + Argon2 implementation
- [ ] Email OTP verification (Resend.com)
- [ ] Password recovery flow
- [ ] JWT storage in OS keychain (Tauri keyring plugin)
- [ ] Auth screens in React (Login, Register, Forgot Password)

### Phase 3 — Skills System (Week 6–7)
- [ ] Local SQLite schema (skills, history, settings)
- [ ] Skills CRUD UI (list, create, edit, delete)
- [ ] 16 template skills seeder
- [ ] Skill Switcher HUD
- [ ] Per-app skill mapping
- [ ] Custom hotkey assignment

### Phase 4 — Billing & Tokens (Week 8–9)
- [ ] Token ledger backend (PostgreSQL)
- [ ] Midtrans integration (sandbox first)
- [ ] Payment UI (plan selection, top-up)
- [ ] Webhook handler + token credit logic
- [ ] Token balance display (tray + main window)
- [ ] Low-balance notifications

### Phase 5 — Polish & Testing (Week 10–11)
- [ ] Full Apple-dark UI polish (animations, glass, spacing)
- [ ] Onboarding flow (5-step wizard)
- [ ] Prompt history UI with search/filter
- [ ] Notification system (toasts + tray states)
- [ ] macOS Accessibility permission prompt flow
- [ ] Windows installer (MSI) + macOS DMG
- [ ] Auto-updater configuration

### Phase 6 — Beta & Launch (Week 12)
- [ ] Closed beta: 25–50 invited users
- [ ] Bug fixes from beta feedback
- [ ] Production VPS setup (Nginx, TLS, monitoring)
- [ ] Landing page (Indonesian language primary)
- [ ] Midtrans production credentials
- [ ] Public launch announcement

---

## 16. Risks & Mitigations

| Risk | Severity | Probability | Mitigation |
|------|----------|------------|------------|
| macOS Accessibility permission rejected by user | High | Medium | Clear onboarding explanation, graceful degradation with clipboard-only mode |
| Clipboard approach breaks in some apps | Medium | Medium | Test matrix of 20+ target apps; fallback: manual copy mode |
| Midtrans webhook delays causing token credit lag | Medium | Low | Optimistic UI + webhook retry queue with exponential backoff |
| AI provider API outage | High | Low | Multi-model fallback routing; user-visible status page |
| Hotkey conflict with system or other apps | Medium | Medium | Startup conflict detection, easy remapping in Settings |
| Data breach (user credentials) | Critical | Very Low | Argon2id, no plaintext storage, rate limiting, regular audits |
| Indonesian payment gateway downtime | Medium | Low | Show multiple payment methods; GoPay + QRIS as primary (highest reliability) |
| enigo text injection fails in certain apps | Medium | Medium | Fallback: write to clipboard and instruct user to paste manually |
| Token balance sync lag between server and desktop | Low | Medium | Poll balance every 30s + update on every prompt completion |

---

## 17. Success Metrics

### North Star Metric

**Weekly Active Prompters (WAP)** — unique users who run at least one successful prompt replacement per week.

### Key Metrics by Phase

**Acquisition**
- App downloads per week
- Trial account registrations
- Download → registration conversion rate (target: 60%)

**Activation**
- Registration → first successful prompt (target: 70% within 24h)
- Onboarding completion rate (target: 80%)
- First skill customization rate (target: 40%)

**Retention**
- Day-7 retention (target: 50%)
- Day-30 retention (target: 35%)
- Monthly active rate for paid users (target: 75%)

**Revenue**
- Trial → paid conversion rate (target: 8%)
- Average Revenue Per User (ARPU) — target Rp 65.000/month
- Monthly Recurring Revenue (MRR) growth
- Token top-up attach rate (% of subscribers who also top-up)

**Engagement**
- Prompts per active user per day (target: 15+)
- Skills created by users (average per account)
- Most-used template skills (ranking)

---

## 18. Open Questions

| # | Question | Owner | Due | Status |
|---|----------|-------|-----|--------|
| 1 | Which AI provider to use as primary? Claude vs GPT-4o Mini cost comparison at scale? | CTO | Phase 1 | Open |
| 2 | Should user personal skills sync to server (Phase 2) or stay local-only permanently? | Product | Phase 1 | Open |
| 3 | What is the exact Midtrans plan required? Snap vs Core API? | Finance | Phase 2 | Open |
| 4 | NPWP field on invoices — required for Business tier? | Legal/Finance | Phase 4 | Open |
| 5 | Pricing: should Pro include unlimited tokens with fair-use cap instead of hard limit? | Product | Phase 1 | Open |
| 6 | App name trademark clearance for "Jack" in Indonesia? | Legal | ASAP | Open |
| 7 | Handle multi-screen setups: HUD should appear on which screen? Active or primary? | Design | Phase 3 | Open |
| 8 | Should the backend proxy AI calls (Jack API key, cost tracked server-side) or allow user-provided API keys? | CTO | Phase 1 | **DECIDED: Jack Proxy sebagai default. BYOK sebagai fitur Pro+ (bukan trial/starter).** |
| 9 | UU PDP compliance: do we need a DPO appointed for MVP scale? | Legal | Phase 4 | Open |
| 10 | Referral / affiliate program — include at launch or delay? | Marketing | Phase 5 | **DECIDED: Implementasikan di MVP. Minimal referral link (+30k token referer, +10k token referee).** |

---

## Appendix A — Rust Crates Manifest

```toml
# Desktop (src-tauri/Cargo.toml)
[dependencies]
tauri = { version = "2", features = ["tray-icon", "devtools"] }
tauri-plugin-updater = "2"
tauri-plugin-notification = "2"
tauri-plugin-keyring = "2"
global-hotkey = "0.5"
arboard = "3"
enigo = "0.2"
sqlx = { version = "0.7", features = ["sqlite", "runtime-tokio", "chrono", "uuid"] }
reqwest = { version = "0.12", features = ["json", "stream"] }
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
uuid = { version = "1", features = ["v4"] }
chrono = { version = "0.4", features = ["serde"] }
keyring = "2"

# Server (server/Cargo.toml)
[dependencies]
axum = { version = "0.7", features = ["ws", "multipart"] }
axum-extra = { version = "0.9", features = ["cookie", "typed-header"] }
tower = "0.4"
tower-http = { version = "0.5", features = ["cors", "trace", "compression-gzip"] }
sqlx = { version = "0.7", features = ["postgres", "runtime-tokio", "chrono", "uuid"] }
redis = { version = "0.25", features = ["aio", "tokio-comp"] }
tokio = { version = "1", features = ["full"] }
argon2 = "0.5"
jsonwebtoken = "9"
reqwest = { version = "0.12", features = ["json", "stream"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
uuid = { version = "1", features = ["v4", "serde"] }
chrono = { version = "0.4", features = ["serde"] }
validator = { version = "0.18", features = ["derive"] }
rand = "0.8"
sha2 = "0.10"
hmac = "0.12"
tracing = "0.1"
tracing-subscriber = "0.3"
dotenv = "0.15"
```

---

## Appendix B — File Structure

```
jack/
├── apps/
│   ├── desktop/
│   │   ├── src/                    # React frontend
│   │   │   ├── components/
│   │   │   │   ├── ui/             # Design system primitives
│   │   │   │   ├── skills/         # Skill list, editor, switcher HUD
│   │   │   │   ├── history/        # History view
│   │   │   │   ├── billing/        # Plans, top-up, invoices
│   │   │   │   ├── settings/       # Settings pages
│   │   │   │   └── auth/           # Login, register, forgot PW
│   │   │   ├── stores/             # Zustand state stores
│   │   │   ├── hooks/              # Custom React hooks
│   │   │   ├── lib/                # API client, utils
│   │   │   └── App.tsx
│   │   └── src-tauri/
│   │       ├── src/
│   │       │   ├── main.rs
│   │       │   ├── hotkey.rs       # Global hotkey registration + handler
│   │       │   ├── clipboard.rs    # Read/write clipboard
│   │       │   ├── injector.rs     # Text injection via enigo
│   │       │   ├── prompt.rs       # Build + send prompt to API
│   │       │   ├── skills.rs       # Load skills from SQLite
│   │       │   ├── history.rs      # Write history to SQLite
│   │       │   ├── tray.rs         # Tray icon management
│   │       │   ├── updater.rs      # Auto-update logic
│   │       │   └── db.rs           # SQLite connection pool
│   │       └── tauri.conf.json
│   └── server/
│       ├── src/
│       │   ├── main.rs
│       │   ├── routes/
│       │   │   ├── auth.rs
│       │   │   ├── user.rs
│       │   │   ├── prompt.rs
│       │   │   ├── billing.rs
│       │   │   └── skills.rs
│       │   ├── middleware/
│       │   │   ├── auth.rs         # JWT extraction + validation
│       │   │   └── rate_limit.rs   # Redis rate limiting
│       │   ├── services/
│       │   │   ├── ai_router.rs    # Multi-model routing
│       │   │   ├── token_ledger.rs # Token debit/credit
│       │   │   ├── midtrans.rs     # Payment integration
│       │   │   └── email.rs        # Resend.com integration
│       │   ├── models/             # SQLx model structs
│       │   ├── db.rs               # PostgreSQL + Redis pools
│       │   └── config.rs           # Environment config
│       └── migrations/             # SQLx migration files
├── shared/
│   └── types/                      # Shared Rust types (workspace)
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Lint + test
│       └── release.yml             # Build + sign + publish
├── infra/
│   ├── nginx.conf
│   ├── docker-compose.yml          # Local dev (PG + Redis)
│   └── deploy.sh
└── docs/
    ├── PRD.md                      # This document
    ├── API.md                      # OpenAPI spec
    └── CONTRIBUTING.md
```
