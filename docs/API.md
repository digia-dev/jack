# Jack API Reference

**Version:** 1.1.0  
**Base URL:** `https://api.hijack.id/api/v1`  
**Protocol:** HTTPS only (TLS 1.3 minimum)  
**Format:** JSON request/response unless otherwise noted  
**Streaming:** SSE (Server-Sent Events) for `/prompt`  
**Last Updated:** 2026-05-22 (Updated per Improvement Report)

---

## Table of Contents

1. [Overview](#1-overview)
2. [Authentication](#2-authentication)
3. [Error Handling](#3-error-handling)
4. [Rate Limiting](#4-rate-limiting)
5. [Auth Endpoints](#5-auth-endpoints)
6. [User Endpoints](#6-user-endpoints)
7. [Billing Endpoints](#7-billing-endpoints)
8. [Prompt Endpoint](#8-prompt-endpoint)
9. [Skills Endpoints](#9-skills-endpoints)
10. [Webhook Endpoints](#10-webhook-endpoints)
11. [Health & Status Endpoints](#11-health--status-endpoints)
12. [Data Types & Enums](#12-data-types--enums)
13. [Pagination](#13-pagination)
14. [Changelog](#14-changelog)

---

## 1. Overview

### Request Format

All `POST` and `PATCH` requests must include:

```
Content-Type: application/json
```

### Response Envelope

All non-streaming responses follow a consistent envelope:

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "meta": { ... }   // optional, used in paginated responses
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Email or password is incorrect.",
    "details": [ ... ]   // optional, for validation errors
  }
}
```

### Versioning

The API is versioned via the URL path (`/api/v1`). Breaking changes will introduce `/api/v2`. Non-breaking additions (new fields, new optional parameters) may be added without a version bump.

### Timestamps

All timestamps are returned in ISO 8601 format with UTC timezone:  
`"2026-05-22T08:30:00.000Z"`

---

## 2. Authentication

### Access Token

Most endpoints require a short-lived JWT access token passed as a Bearer token in the `Authorization` header:

```
Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
```

- Algorithm: `RS256`
- Expiry: 15 minutes
- Payload claims: `sub` (user_id), `email`, `plan`, `iat`, `exp`

> **Note:** `token_balance_snapshot` telah **dihapus** dari JWT payload. Balance yang tersimpan di token bisa stale hingga 15 menit. Gunakan `GET /billing/balance` atau data dari SSE `done` event untuk balance terbaru.

### Refresh Token

A long-lived opaque refresh token is issued at login and stored as an `HttpOnly`, `Secure`, `SameSite=Strict` cookie named `jack_refresh`:

```
Set-Cookie: jack_refresh=<token>; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth/refresh; Max-Age=2592000
```

- Expiry: 30 days
- Rotated on every use (refresh token rotation)
- Bound to issuing device fingerprint

### Token Lifecycle

```
Login → [access_token (15min)] + [refresh cookie (30d)]
           │
           ▼ (expires)
      POST /auth/refresh → new [access_token] + rotated [refresh cookie]
           │
           ▼ (logout or revoke)
      POST /auth/logout → refresh cookie invalidated
```

---

## 3. Error Handling

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Resource created |
| `204` | Success, no content |
| `400` | Bad request / validation error |
| `401` | Unauthenticated (missing or invalid token) |
| `403` | Forbidden (authenticated but not authorized) |
| `404` | Resource not found |
| `409` | Conflict (e.g. email already registered) |
| `422` | Unprocessable entity (business logic error) |
| `429` | Rate limit exceeded |
| `500` | Internal server error |
| `503` | Service temporarily unavailable |

### Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | One or more request fields failed validation |
| `INVALID_CREDENTIALS` | 401 | Email or password incorrect |
| `TOKEN_EXPIRED` | 401 | Access token has expired |
| `TOKEN_INVALID` | 401 | Access token is malformed or signature invalid |
| `REFRESH_TOKEN_EXPIRED` | 401 | Refresh token has expired; re-login required |
| `REFRESH_TOKEN_INVALID` | 401 | Refresh token not found or already used |
| `FORBIDDEN` | 403 | Action not permitted for current user/plan |
| `NOT_FOUND` | 404 | Requested resource does not exist |
| `EMAIL_ALREADY_EXISTS` | 409 | Email is already registered |
| `OTP_INVALID` | 422 | OTP code is incorrect |
| `OTP_EXPIRED` | 422 | OTP has expired (15 min TTL) |
| `OTP_MAX_ATTEMPTS` | 422 | Too many failed OTP attempts; new OTP required |
| `ACCOUNT_NOT_VERIFIED` | 403 | Email not yet verified |
| `ACCOUNT_SUSPENDED` | 403 | Account has been suspended |
| `ACCOUNT_DELETED` | 403 | Account is in deletion grace period |
| `INSUFFICIENT_TOKENS` | 422 | Token balance too low for this request |
| `MODEL_NOT_AVAILABLE` | 422 | Requested model not available on current plan |
| `RESET_TOKEN_INVALID` | 422 | Password reset token invalid or expired |
| `PAYMENT_FAILED` | 422 | Payment initiation failed |
| `RATE_LIMITED` | 429 | Too many requests; see `Retry-After` header |
| `AI_PROVIDER_ERROR` | 503 | Upstream AI provider returned an error |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

### Validation Error Format

When `VALIDATION_ERROR` is returned, `details` contains per-field errors:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      {
        "field": "password",
        "message": "Password must be at least 8 characters and contain one uppercase letter, one number, and one special character."
      },
      {
        "field": "email",
        "message": "Must be a valid email address."
      }
    ]
  }
}
```

---

## 4. Rate Limiting

Rate limiting is enforced per endpoint group using a sliding window algorithm backed by Redis.

| Scope | Limit | Window | Applied To |
|-------|-------|--------|------------|
| `POST /auth/login` | 10 requests | 15 minutes | Per IP |
| `POST /auth/register` | 5 requests | 1 hour | Per IP |
| `POST /auth/verify-otp` | 5 attempts | Per OTP | Per OTP ID |
| `POST /auth/forgot-password` | 3 requests | 1 hour | Per IP + email |
| `POST /prompt` | 60 requests | 1 minute | Per user |
| `POST /billing/topup` | 10 requests | 1 hour | Per user |
| `GET /skills/templates` | 60 requests | 1 minute | Per IP |
| Global authenticated | 300 requests | 1 minute | Per user |
| Global unauthenticated | 30 requests | 1 minute | Per IP |

### Rate Limit Headers

All responses include:

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 47
X-RateLimit-Reset: 1748944860
```

When rate limited (`429`), the response also includes:

```
Retry-After: 34
```

---

## 5. Auth Endpoints

---

### POST `/auth/register`

Register a new user account. Sends an OTP verification email.

**Authentication:** None

**Request Body:**

```json
{
  "full_name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "Secure@123"
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `full_name` | string | ✅ | 2–80 characters |
| `email` | string | ✅ | Valid email, unique |
| `password` | string | ✅ | Min 8 chars, 1 uppercase, 1 number, 1 special char |

**Response `201`:**

```json
{
  "success": true,
  "data": {
    "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "budi@example.com",
    "verification_expires_at": "2026-05-22T09:00:00.000Z"
  }
}
```

**Error Codes:** `VALIDATION_ERROR`, `EMAIL_ALREADY_EXISTS`

**Notes:**
- A 6-digit OTP is sent to the provided email. Valid for 15 minutes.
- Account status is `pending_verification` until OTP is confirmed.
- Attempting to login before verification returns `ACCOUNT_NOT_VERIFIED`.

---

### POST `/auth/verify-otp`

Verify email address with the OTP sent during registration or email change.

**Authentication:** None

**Request Body:**

```json
{
  "user_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "otp": "847291",
  "type": "registration"
}
```

| Field | Type | Required | Values |
|-------|------|----------|--------|
| `user_id` | string (UUID) | ✅ | — |
| `otp` | string | ✅ | 6-digit numeric string |
| `type` | string | ✅ | `registration` \| `email_change` |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJSUzI1NiJ9...",
    "token_type": "Bearer",
    "expires_in": 900,
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "full_name": "Budi Santoso",
      "email": "budi@example.com",
      "plan": "trial",
      "token_balance": 50000,
      "avatar_url": null,
      "language": "id",
      "created_at": "2026-05-22T08:30:00.000Z"
    }
  }
}
```

Sets `jack_refresh` cookie on response.

**Error Codes:** `OTP_INVALID`, `OTP_EXPIRED`, `OTP_MAX_ATTEMPTS`, `NOT_FOUND`

---

### POST `/auth/login`

Authenticate with email and password. Returns JWT access token and sets refresh cookie.

**Authentication:** None

**Request Body:**

```json
{
  "email": "budi@example.com",
  "password": "Secure@123",
  "device_name": "MacBook Pro (Budi)",
  "os": "macOS 15.2"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `email` | string | ✅ | — |
| `password` | string | ✅ | — |
| `device_name` | string | ❌ | Shown in session list. Max 100 chars |
| `os` | string | ❌ | Shown in session list. Max 50 chars |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJSUzI1NiJ9...",
    "token_type": "Bearer",
    "expires_in": 900,
    "user": {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "full_name": "Budi Santoso",
      "email": "budi@example.com",
      "plan": "pro",
      "plan_expires_at": "2026-06-22T00:00:00.000Z",
      "token_balance": 847293,
      "avatar_url": "https://cdn.hijack.id/avatars/a1b2c3d4.jpg",
      "language": "id",
      "timezone": "Asia/Jakarta",
      "created_at": "2026-01-10T08:00:00.000Z"
    }
  }
}
```

Sets `jack_refresh` cookie on response.

**Error Codes:** `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `ACCOUNT_NOT_VERIFIED`, `ACCOUNT_SUSPENDED`, `ACCOUNT_DELETED`

---

### POST `/auth/refresh`

Exchange a valid refresh token (from cookie) for a new access token. The refresh token is rotated on each use.

**Authentication:** `jack_refresh` cookie (required)

**Request Body:** None

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJSUzI1NiJ9...",
    "token_type": "Bearer",
    "expires_in": 900
  }
}
```

Sets a new `jack_refresh` cookie (old one is invalidated).

**Error Codes:** `REFRESH_TOKEN_INVALID`, `REFRESH_TOKEN_EXPIRED`

---

### POST `/auth/logout`

Invalidate the current session (revokes the refresh token).

**Authentication:** Bearer token

**Request Body:** None

**Response `204`:** No content

Clears `jack_refresh` cookie.

**Notes:** Access tokens cannot be revoked (they expire naturally in 15 min). To revoke all sessions use `DELETE /user/sessions`.

---

### POST `/auth/forgot-password`

Send a password reset link to the user's email.

**Authentication:** None

**Request Body:**

```json
{
  "email": "budi@example.com"
}
```

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "message": "If that email is registered, a reset link has been sent."
  }
}
```

**Notes:**
- Response is always the same regardless of whether email exists (anti-enumeration).
- Reset link format: `jack://reset?token=<uuid>` (deep link opens desktop app).
- Token expires in 1 hour, single-use.

**Error Codes:** `VALIDATION_ERROR`, `RATE_LIMITED`

---

### POST `/auth/reset-password`

Set a new password using a valid reset token.

**Authentication:** None

**Request Body:**

```json
{
  "token": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "password": "NewSecure@456",
  "password_confirm": "NewSecure@456"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `token` | string (UUID) | ✅ | From reset email link |
| `password` | string | ✅ | Min 8 chars, 1 uppercase, 1 number, 1 special char |
| `password_confirm` | string | ✅ | Must match `password` |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "message": "Password has been reset. All sessions have been logged out."
  }
}
```

**Notes:** All active sessions are invalidated on successful reset.

**Error Codes:** `VALIDATION_ERROR`, `RESET_TOKEN_INVALID`

---

## 6. User Endpoints

---

### GET `/user/me`

Get the authenticated user's full profile.

**Authentication:** Bearer token

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "full_name": "Budi Santoso",
    "email": "budi@example.com",
    "email_verified": true,
    "avatar_url": "https://cdn.hijack.id/avatars/a1b2c3d4.jpg",
    "language": "id",
    "timezone": "Asia/Jakarta",
    "plan": "pro",
    "plan_expires_at": "2026-06-22T00:00:00.000Z",
    "token_balance": 847293,
    "token_balance_subscription": 820000,
    "token_balance_topup": 27293,
    "created_at": "2026-01-10T08:00:00.000Z",
    "updated_at": "2026-05-20T14:30:00.000Z"
  }
}
```

| Field | Description |
|-------|-------------|
| `token_balance` | Total usable tokens (subscription + top-up) |
| `token_balance_subscription` | Tokens from current subscription cycle (expires on renewal) |
| `token_balance_topup` | Permanent top-up tokens (never expire) |

---

### PATCH `/user/me`

Update the authenticated user's profile.

**Authentication:** Bearer token

**Request Body:** (all fields optional, include only what changes)

```json
{
  "full_name": "Budi Santoso Wijaya",
  "language": "en",
  "timezone": "Asia/Makassar",
  "avatar_base64": "data:image/jpeg;base64,/9j/4AAQSkZJRgAB..."
}
```

| Field | Type | Constraints |
|-------|------|-------------|
| `full_name` | string | 2–80 characters |
| `language` | string | `id` \| `en` |
| `timezone` | string | Valid IANA timezone string |
| `avatar_base64` | string | JPEG or PNG, max 2MB encoded, `data:image/...;base64,...` format |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "full_name": "Budi Santoso Wijaya",
    "language": "en",
    "timezone": "Asia/Makassar",
    "avatar_url": "https://cdn.hijack.id/avatars/a1b2c3d4.jpg",
    "updated_at": "2026-05-22T09:15:00.000Z"
  }
}
```

**Notes:**
- To change email, use `PATCH /user/me/email` (separate endpoint due to OTP re-verification flow).
- To change password, use `PATCH /user/me/password`.

**Error Codes:** `VALIDATION_ERROR`

---

### PATCH `/user/me/email`

Initiate an email address change. Sends OTP to the new email.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "new_email": "budi.new@example.com",
  "password": "Secure@123"
}
```

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "message": "OTP sent to budi.new@example.com. Verify within 15 minutes.",
    "verification_expires_at": "2026-05-22T09:30:00.000Z"
  }
}
```

Then call `POST /auth/verify-otp` with `type: "email_change"` to confirm.

**Error Codes:** `VALIDATION_ERROR`, `INVALID_CREDENTIALS`, `EMAIL_ALREADY_EXISTS`

---

### PATCH `/user/me/password`

Change the authenticated user's password.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "current_password": "Secure@123",
  "new_password": "NewSecure@456",
  "new_password_confirm": "NewSecure@456"
}
```

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "message": "Password updated successfully."
  }
}
```

**Error Codes:** `VALIDATION_ERROR`, `INVALID_CREDENTIALS`

---

### DELETE `/user/me`

Request account deletion. Initiates a 30-day soft-delete grace period.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "password": "Secure@123",
  "reason": "Switching to a different tool"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `password` | string | ✅ | Required to confirm intent |
| `reason` | string | ❌ | Optional feedback. Max 500 chars |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "message": "Account scheduled for deletion.",
    "deletion_at": "2026-06-21T09:00:00.000Z",
    "recovery_instructions": "Log in before this date to cancel deletion."
  }
}
```

**Notes:**
- All sessions are immediately invalidated.
- User can recover account by logging in before `deletion_at`.
- Data is permanently deleted after grace period.

**Error Codes:** `INVALID_CREDENTIALS`

---

### GET `/user/sessions`

List all active sessions for the authenticated user.

**Authentication:** Bearer token

**Response `200`:**

```json
{
  "success": true,
  "data": [
    {
      "id": "sess-uuid-1",
      "device_name": "MacBook Pro (Budi)",
      "os": "macOS 15.2",
      "ip_address": "180.252.x.x",
      "location": "Jakarta, ID",
      "last_active_at": "2026-05-22T09:10:00.000Z",
      "created_at": "2026-05-01T08:00:00.000Z",
      "is_current": true
    },
    {
      "id": "sess-uuid-2",
      "device_name": "PC Kantor",
      "os": "Windows 11",
      "ip_address": "103.41.x.x",
      "location": "Surabaya, ID",
      "last_active_at": "2026-05-20T17:30:00.000Z",
      "created_at": "2026-04-15T09:00:00.000Z",
      "is_current": false
    }
  ]
}
```

---

### DELETE `/user/sessions/{session_id}`

Revoke a specific session (force logout on that device).

**Authentication:** Bearer token

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `session_id` | string (UUID) | Session ID from `GET /user/sessions` |

**Response `204`:** No content

**Notes:** Cannot revoke the current session (use `POST /auth/logout` instead).

**Error Codes:** `NOT_FOUND`, `FORBIDDEN`

---

### DELETE `/user/sessions`

Revoke all sessions except the current one.

**Authentication:** Bearer token

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "revoked_count": 3
  }
}
```

---

## 7. Billing Endpoints

---

### GET `/billing/balance`

Get the current token balance and subscription details.

**Authentication:** Bearer token

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "token_balance": 847293,
    "token_balance_subscription": 820000,
    "token_balance_topup": 27293,
    "plan": "pro",
    "plan_label": "Pro",
    "subscription_status": "active",
    "current_period_start": "2026-05-22T00:00:00.000Z",
    "current_period_end": "2026-06-22T00:00:00.000Z",
    "days_until_renewal": 31,
    "auto_topup_enabled": false,
    "auto_topup_threshold": null,
    "auto_topup_pack_id": null
  }
}
```

---

### GET `/billing/usage`

Get paginated token usage history.

**Authentication:** Bearer token

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | `1` | Page number |
| `per_page` | integer | `20` | Items per page (max 100) |
| `from` | string (ISO date) | 30 days ago | Filter start date |
| `to` | string (ISO date) | now | Filter end date |
| `model` | string | — | Filter by model name |

**Response `200`:**

```json
{
  "success": true,
  "data": [
    {
      "id": "usage-uuid-1",
      "tokens_in": 145,
      "tokens_out": 312,
      "tokens_total": 457,
      "model": "claude-haiku-3-5",
      "created_at": "2026-05-22T09:05:00.000Z"
    },
    {
      "id": "usage-uuid-2",
      "tokens_in": 89,
      "tokens_out": 201,
      "tokens_total": 290,
      "model": "claude-haiku-3-5",
      "created_at": "2026-05-22T08:47:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 1847,
    "total_pages": 93,
    "total_tokens_period": 2847293,
    "from": "2026-04-22T00:00:00.000Z",
    "to": "2026-05-22T09:15:00.000Z"
  }
}
```

**Notes:** Prompt content is never stored or returned server-side. Only token counts are logged.

---

### GET `/billing/payments`

Get paginated payment history.

**Authentication:** Bearer token

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | `1` | Page number |
| `per_page` | integer | `20` | Items per page (max 100) |
| `status` | string | — | Filter: `pending` \| `success` \| `failed` \| `refunded` |

**Response `200`:**

```json
{
  "success": true,
  "data": [
    {
      "id": "pay-uuid-1",
      "amount_idr": 99000,
      "amount_formatted": "Rp 99.000",
      "tokens_credited": 1000000,
      "payment_method": "gopay",
      "type": "subscription",
      "plan": "pro",
      "status": "success",
      "midtrans_order_id": "JACK-1748944800-a1b2c3d4",
      "invoice_pdf_url": "https://cdn.hijack.id/invoices/pay-uuid-1.pdf",
      "created_at": "2026-05-22T00:00:00.000Z",
      "completed_at": "2026-05-22T00:00:47.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 5,
    "total_pages": 1
  }
}
```

---

### GET `/billing/plans`

Get all available plans and top-up packs. Public endpoint.

**Authentication:** None

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "trial",
        "name": "Trial",
        "price_idr": 0,
        "price_formatted": "Gratis",
        "tokens_per_month": 20000,
        "tokens_topup_only": true,
        "models": ["claude-haiku-3-5", "gpt-4o-mini"],
        "features": [
          "Semua fitur MVP",
          "20.000 token sekali pakai",
          "Tanpa kartu kredit"
        ],
        "is_popular": false
      },
      {
        "id": "starter",
        "name": "Starter",
        "price_idr": 29000,
        "price_formatted": "Rp 29.000/bln",
        "tokens_per_month": 200000,
        "models": ["claude-haiku-3-5", "gpt-4o-mini"],
        "features": [
          "200.000 token/bulan",
          "Semua fitur MVP",
          "Riwayat prompt lokal"
        ],
        "is_popular": false
      },
      {
        "id": "pro",
        "name": "Pro",
        "price_idr": 99000,
        "price_formatted": "Rp 99.000/bln",
        "tokens_per_month": 1000000,
        "models": ["claude-haiku-3-5", "claude-sonnet-4", "gpt-4o-mini", "gpt-4o", "gemini-flash-2"],
        "features": [
          "1.000.000 token/bulan",
          "Semua model AI",
          "Skill Chaining",
          "Context dokumen penuh",
          "Prioritas dukungan"
        ],
        "is_popular": true
      },
      {
        "id": "business",
        "name": "Business",
        "price_idr": 299000,
        "price_formatted": "Rp 299.000/bln",
        "tokens_per_month": 5000000,
        "models": ["all"],
        "features": [
          "5.000.000 token/bulan",
          "Semua model AI + prioritas",
          "Workspace 5 kursi",
          "Dashboard analitik",
          "Skill library bersama"
        ],
        "is_popular": false
      }
    ],
    "topup_packs": [
      {
        "id": "topup_mini",
        "name": "Paket Mini",
        "price_idr": 15000,
        "price_formatted": "Rp 15.000",
        "tokens": 100000,
        "price_per_1k_tokens": 150,
        "never_expires": true
      },
      {
        "id": "topup_standard",
        "name": "Paket Standar",
        "price_idr": 35000,
        "price_formatted": "Rp 35.000",
        "tokens": 300000,
        "price_per_1k_tokens": 117,
        "never_expires": true
      },
      {
        "id": "topup_plus",
        "name": "Paket Plus",
        "price_idr": 75000,
        "price_formatted": "Rp 75.000",
        "tokens": 750000,
        "price_per_1k_tokens": 100,
        "never_expires": true
      },
      {
        "id": "topup_jumbo",
        "name": "Paket Jumbo",
        "price_idr": 150000,
        "price_formatted": "Rp 150.000",
        "tokens": 2000000,
        "price_per_1k_tokens": 75,
        "never_expires": true
      }
    ]
  }
}
```

---

### POST `/billing/topup`

Initiate a token top-up purchase. Returns a Midtrans Snap token.

**Authentication:** Bearer token

**Request Headers:**

| Header | Required | Description |
|--------|----------|-------------|
| `Idempotency-Key` | ✅ | UUID v4 generated by client. Prevents duplicate charges on network retry. |

```
Idempotency-Key: 550e8400-e29b-41d4-a716-446655440000
```

Server menyimpan key ini di Redis dengan TTL 24 jam. Request duplikat dengan key yang sama mengembalikan response original tanpa memproses ulang.

**Request Body:**

```json
{
  "pack_id": "topup_standard",
  "payment_method": "gopay"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `pack_id` | string | ✅ | One of the `topup_packs[].id` values |
| `payment_method` | string | ❌ | Preferred method hint; Midtrans may show all options regardless |

**Response `201`:**

```json
{
  "success": true,
  "data": {
    "payment_id": "pay-uuid-new",
    "midtrans_order_id": "JACK-1748944900-a1b2c3d4",
    "midtrans_snap_token": "66e4fa55-fdac-4ef9-91b5-733b97d1b862",
    "midtrans_redirect_url": "https://app.midtrans.com/snap/v2/vtweb/66e4fa55-fdac-4ef9-91b5-733b97d1b862",
    "amount_idr": 35000,
    "amount_formatted": "Rp 35.000",
    "tokens": 300000,
    "expires_at": "2026-05-22T10:15:00.000Z"
  }
}
```

**Notes:**
- Desktop app opens `midtrans_redirect_url` in an in-app WebView or system browser.
- Payment status is confirmed via webhook (`POST /billing/webhook/midtrans`), not polling.
- The desktop app polls `GET /billing/balance` every 5 seconds for up to 10 minutes to detect credit.

**Error Codes:** `VALIDATION_ERROR`, `PAYMENT_FAILED`, `RATE_LIMITED`

---

### POST `/billing/subscribe`

Subscribe to a monthly plan. Initiates Midtrans payment.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "plan_id": "pro",
  "payment_method": "bca_va"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `plan_id` | string | ✅ | `starter` \| `pro` \| `business` |
| `payment_method` | string | ❌ | Preferred payment hint |

**Response `201`:**

```json
{
  "success": true,
  "data": {
    "payment_id": "pay-uuid-sub",
    "midtrans_order_id": "JACK-SUB-1748944900-a1b2c3d4",
    "midtrans_snap_token": "77f5gb66-gebd-5fg0-92c6-844c08e2c973",
    "midtrans_redirect_url": "https://app.midtrans.com/snap/v2/vtweb/77f5gb66...",
    "plan_id": "pro",
    "amount_idr": 99000,
    "amount_formatted": "Rp 99.000",
    "billing_cycle_start": "2026-05-22T00:00:00.000Z",
    "billing_cycle_end": "2026-06-22T00:00:00.000Z",
    "expires_at": "2026-05-22T10:15:00.000Z"
  }
}
```

**Notes:**
- If user is already on a lower plan, upgrading is prorated (applied immediately).
- If downgrading, the change takes effect at the next billing cycle.

**Error Codes:** `VALIDATION_ERROR`, `PAYMENT_FAILED`

---

### DELETE `/billing/subscribe`

Cancel the current subscription. Takes effect at end of current billing period.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "reason": "Too expensive"
}
```

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "message": "Subscription cancelled.",
    "active_until": "2026-06-22T00:00:00.000Z",
    "downgrade_to": "trial"
  }
}
```

**Notes:**
- No refund is issued for the current period (stated in ToS).
- User retains plan benefits until `active_until`.
- After that, account reverts to trial limits (no new token allocation).

---

### PATCH `/billing/auto-topup`

Configure automatic top-up settings.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "enabled": true,
  "threshold_tokens": 5000,
  "pack_id": "topup_standard",
  "payment_method_token": "card-token-from-midtrans"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `enabled` | boolean | ✅ | Enable or disable auto-topup |
| `threshold_tokens` | integer | If enabled | Trigger auto-topup when balance drops below this |
| `pack_id` | string | If enabled | Which pack to purchase automatically |
| `payment_method_token` | string | If enabled | Midtrans-tokenized saved payment method |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "auto_topup_enabled": true,
    "threshold_tokens": 5000,
    "pack_id": "topup_standard",
    "updated_at": "2026-05-22T09:30:00.000Z"
  }
}
```

---

## 8. Prompt Endpoint

---

### POST `/prompt`

Submit selected text with a skill for AI transformation. Responds with a Server-Sent Events (SSE) stream.

**Authentication:** Bearer token

**Request Body:**

```json
{
  "text": "pelanggan komplain barang belum sampai sudah 2 minggu",
  "system_prompt": "Kamu adalah agen customer service yang ramah dan profesional. Balas dengan empati dan berikan solusi yang jelas. Gunakan bahasa Indonesia yang sopan. Hanya balas dengan teks pengganti, tanpa penjelasan tambahan.",
  "model": "claude-haiku-3-5",
  "temperature": 0.7,
  "max_tokens": 1000,
  "output_format": "plain_text",
  "context_window": "selected_only",
  "skill_id": "local-skill-uuid",
  "skill_name": "Customer Service"
}
```

| Field | Type | Required | Default | Constraints |
|-------|------|----------|---------|-------------|
| `text` | string | ✅ | — | 1–32,000 chars |
| `system_prompt` | string | ✅ | — | 1–4,000 chars |
| `model` | string | ❌ | `claude-haiku-3-5` | See model list in §12 |
| `temperature` | float | ❌ | `0.7` | `0.0` – `2.0` |
| `max_tokens` | integer | ❌ | `1000` | `50` – `4000` |
| `output_format` | string | ❌ | `plain_text` | See output formats in §12 |
| `context_window` | string | ❌ | `selected_only` | `selected_only` \| `include_surrounding` |
| `skill_id` | string | ❌ | — | Local skill UUID, used for usage analytics only |
| `skill_name` | string | ❌ | — | Displayed in usage log |

**Response: SSE Stream (`Content-Type: text/event-stream`)**

The response is a stream of SSE events. The connection stays open until the AI finishes generating, the user cancels, or an error occurs.

```
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
X-Accel-Buffering: no
```

**Event: `chunk`** — Incremental output text

```
data: {"type":"chunk","content":"Terima kasih "}

data: {"type":"chunk","content":"sudah menghubungi "}

data: {"type":"chunk","content":"kami. Kami mohon maaf "}
```

**Event: `done`** — Stream complete, billing info included

```
data: {"type":"done","tokens_in":47,"tokens_out":183,"tokens_total":230,"remaining_balance":847063,"remaining_subscription":819770,"remaining_topup":27293}
```

**Event: `info`** — Informational message (stream continues after this)

```
data: {"type":"info","message":"Menggunakan model alternatif (gemini-flash-2) karena model utama sedang tidak tersedia."}
```

Dikirim saat terjadi AI provider fallback. Client harus menampilkan notifikasi ringan tanpa menghentikan stream.

**AI Provider Fallback Hierarchy:**
```
Primary:  claude-haiku-3-5
Fallback: gemini-flash-2  (retry setelah 1× gagal)
Last:     gpt-4o-mini     (failover setelah 2× gagal)
```

**Event: `error`** — An error occurred (stream terminates after this)

```
data: {"type":"error","code":"AI_PROVIDER_ERROR","message":"Upstream model temporarily unavailable. Please try again."}
```

**Event: `cancelled`** — Client cancelled mid-stream

```
data: {"type":"cancelled","tokens_in":47,"tokens_out":41,"tokens_total":88,"remaining_balance":847205}
```

**Cancellation:**

To cancel a running prompt, the client simply closes the HTTP connection (abort the fetch/request). The server detects the disconnection, stops the AI stream, partially deducts only the tokens used so far (`tokens_in` + tokens generated before cancel), and returns a `cancelled` event before closing.

**Pre-flight Token Check:**

Before sending to the AI provider, the server estimates the input token cost and checks if the user has sufficient balance. If not, a `400` error is returned immediately (no stream opened):

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_TOKENS",
    "message": "Your token balance (342) is insufficient for this request (estimated minimum: 500). Please top up your account.",
    "data": {
      "current_balance": 342,
      "estimated_minimum": 500,
      "topup_url": "jack://billing/topup"
    }
  }
}
```

**Model Access by Plan:**

| Model | Trial | Starter | Pro | Business |
|-------|-------|---------|-----|----------|
| `claude-haiku-3-5` | ✅ | ✅ | ✅ | ✅ |
| `gpt-4o-mini` | ✅ | ✅ | ✅ | ✅ |
| `gemini-flash-2` | ✅ | ✅ | ✅ | ✅ |
| `claude-sonnet-4` | ❌ | ❌ | ✅ | ✅ |
| `gpt-4o` | ❌ | ❌ | ✅ | ✅ |
| `gemini-pro-2` | ❌ | ❌ | ✅ | ✅ |

Attempting to use a model not on your plan returns `MODEL_NOT_AVAILABLE`.

**Error Codes:** `VALIDATION_ERROR`, `INSUFFICIENT_TOKENS`, `MODEL_NOT_AVAILABLE`, `AI_PROVIDER_ERROR`, `RATE_LIMITED`

**Client-side Implementation (Rust) — dengan proper SSE parser:**

```rust
use reqwest::Client;
use futures_util::StreamExt;

async fn stream_prompt(
    client: &Client,
    access_token: &str,
    req: PromptRequest,
) -> Result<(), Box<dyn std::error::Error>> {
    let response = client
        .post("https://api.hijack.id/api/v1/prompt")
        .bearer_auth(access_token)
        .json(&req)
        .send()
        .await?;

    let mut stream = response.bytes_stream();
    let mut full_output = String::new();
    // Buffer untuk handle partial SSE frames
    let mut buffer = String::new();

    while let Some(chunk) = stream.next().await {
        buffer.push_str(&String::from_utf8_lossy(&chunk?));

        // Process complete SSE events (dipisahkan oleh \n\n)
        while let Some(event_end) = buffer.find("\n\n") {
            let event_str = buffer[..event_end].to_string();
            buffer = buffer[event_end + 2..].to_string();

            for line in event_str.lines() {
                if let Some(data) = line.strip_prefix("data: ") {
                    let event: SseEvent = serde_json::from_str(data)?;
                    match event.event_type.as_str() {
                        "chunk" => {
                            full_output.push_str(&event.content.unwrap_or_default());
                        }
                        "info" => {
                            // Tampilkan notifikasi ringan (model fallback)
                            notify::info(&event.message.unwrap_or_default());
                        }
                        "done" => {
                            clipboard::write(&full_output);
                            enigo::paste();
                            tray::update_balance(event.remaining_balance.unwrap_or(0));
                            return Ok(());
                        }
                        "error" => {
                            notify::error(&event.message.unwrap_or_default());
                            return Err(event.code.unwrap_or_default().into());
                        }
                        _ => {} // Abaikan whitespace dan SSE comment lines
                    }
                }
            }
        }
    }
    Ok(())
}
```

---

## 9. Skills Endpoints

User personal skills are stored locally in SQLite on the client. The server only manages official template skills.

---

### GET `/skills/templates`

Get all active official skill templates.

**Authentication:** Bearer token

**Caching:** Response includes cache headers — client should cache locally and only refresh when ETag changes or data is > 24 hours old.

```
Cache-Control: public, max-age=3600, stale-while-revalidate=86400
ETag: "v1-templates-20260522"
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category (e.g. `customer_service`, `finance`) |
| `lang` | string | `id` \| `en` (default: user's language preference) |

**Response `200`:**

```json
{
  "success": true,
  "data": [
    {
      "id": "tmpl-cs-id",
      "name": "Customer Service",
      "description": "Tulis ulang pesan sebagai balasan CS yang hangat dan profesional.",
      "category": "customer_service",
      "icon": "🎧",
      "color": "#007AFF",
      "system_prompt": "Kamu adalah agen customer service yang ramah, empatik, dan profesional. Tulis ulang teks yang diberikan sebagai balasan CS yang sopan, solusi-oriented, dan menggunakan bahasa Indonesia yang baik. Hanya balas dengan teks pengganti, tanpa penjelasan atau preamble.",
      "default_model": "claude-haiku-3-5",
      "default_temperature": 0.7,
      "default_max_tokens": 800,
      "default_output_format": "plain_text",
      "sort_order": 1,
      "lang": "id"
    },
    {
      "id": "tmpl-accountant-id",
      "name": "Akuntan",
      "description": "Format data keuangan dengan presisi, konvensi akuntansi Indonesia.",
      "category": "finance",
      "icon": "📊",
      "color": "#30D158",
      "system_prompt": "Kamu adalah akuntan profesional dengan keahlian standar akuntansi Indonesia (SAK). Format atau analisis teks keuangan yang diberikan dengan presisi tinggi. Gunakan terminologi akuntansi yang tepat, format angka dengan titik sebagai pemisah ribuan dan koma sebagai desimal (contoh: Rp 1.500.000,00). Hanya balas dengan output yang diminta, tanpa penjelasan tambahan.",
      "default_model": "claude-haiku-3-5",
      "default_temperature": 0.3,
      "default_max_tokens": 1000,
      "default_output_format": "plain_text",
      "sort_order": 2,
      "lang": "id"
    }
  ]
}
```

---

### GET `/skills/templates/{template_id}`

Get a single skill template by ID.

**Authentication:** Bearer token

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `template_id` | string | Template UUID |

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "id": "tmpl-cs-id",
    "name": "Customer Service",
    "description": "Tulis ulang pesan sebagai balasan CS yang hangat dan profesional.",
    "category": "customer_service",
    "icon": "🎧",
    "color": "#007AFF",
    "system_prompt": "Kamu adalah agen customer service...",
    "default_model": "claude-haiku-3-5",
    "default_temperature": 0.7,
    "default_max_tokens": 800,
    "default_output_format": "plain_text",
    "sort_order": 1,
    "lang": "id",
    "usage_count_global": 84729
  }
}
```

**Error Codes:** `NOT_FOUND`

---

## 10. Webhook Endpoints

---

### POST `/billing/webhook/midtrans`

Receives payment status notifications from Midtrans. This endpoint is called by Midtrans servers, not the desktop app.

**Authentication:** HMAC-SHA512 signature verification  
Header: `X-Callback-Signature` — Midtrans signature to verify

**Verification:**

```
signature = SHA512(order_id + status_code + gross_amount + server_key)
```

Requests that fail signature verification are rejected with `403`.

**Request Body (Midtrans Notification):**

```json
{
  "transaction_time": "2026-05-22 09:00:00",
  "transaction_status": "settlement",
  "transaction_id": "513f1f01-c9f4-4b2e-b482-9f7c31ea7f1e",
  "status_message": "midtrans payment notification",
  "status_code": "200",
  "signature_key": "228...",
  "payment_type": "gopay",
  "order_id": "JACK-1748944900-a1b2c3d4",
  "merchant_id": "G123456789",
  "gross_amount": "35000.00",
  "fraud_status": "accept",
  "currency": "IDR"
}
```

**Response `200`:**

```json
{ "status": "ok" }
```

**Processing Logic:**

```
1. Verify HMAC-SHA512 signature
2. Look up payment by midtrans_order_id
3. Check transaction_status:
   - "settlement" or "capture" → credit tokens, update payment status to "success"
   - "deny", "cancel", "expire" → update payment status to "failed"
   - "pending" → no action (already pending)
4. If crediting tokens:
   a. Insert into token_ledger (credit)
   b. Update user's plan if subscription
   c. Send email receipt
5. Return 200 quickly (Midtrans retries if 2xx not received within 10s)
```

**Notes:**
- Midtrans retries failed webhook deliveries with exponential backoff up to 7 times.
- The server must respond within 10 seconds or Midtrans considers it failed.
- Duplicate webhooks for the same `transaction_id` are idempotently ignored.

---

## 11. Health & Status Endpoints

---

### GET `/health`

Basic liveness check. Returns immediately.

**Authentication:** None

**Response `200`:**

```json
{
  "status": "ok",
  "timestamp": "2026-05-22T09:15:00.000Z"
}
```

---

### GET `/health/ready`

Readiness check — verifies all dependencies are connected.

**Authentication:** None

**Response `200` (healthy):**

```json
{
  "status": "ready",
  "checks": {
    "database": "ok",
    "redis": "ok",
    "ai_provider": "ok"
  },
  "timestamp": "2026-05-22T09:15:00.000Z",
  "version": "1.0.0"
}
```

**Response `503` (degraded):**

```json
{
  "status": "degraded",
  "checks": {
    "database": "ok",
    "redis": "ok",
    "ai_provider": "error"
  },
  "timestamp": "2026-05-22T09:15:00.000Z",
  "version": "1.0.0"
}
```

---

### GET `/version`

Get current API version and minimum required client version.

**Authentication:** None

**Response `200`:**

```json
{
  "success": true,
  "data": {
    "api_version": "1.0.0",
    "min_client_version": "1.0.0",
    "latest_client_version": "1.2.1",
    "update_url": "https://releases.hijack.id/latest",
    "maintenance_mode": false,
    "maintenance_message": null
  }
}
```

**Notes:** Desktop app calls this on startup. If `maintenance_mode: true`, app shows maintenance screen and blocks prompts.

---

## 12. Data Types & Enums

### Plans

| Value | Description |
|-------|-------------|
| `trial` | Free trial (50,000 one-time tokens) |
| `starter` | Rp 29.000/month, 200,000 tokens |
| `pro` | Rp 99.000/month, 1,000,000 tokens + opsi BYOK |
| `pro_team` | Rp 99.000 + Rp 25.000/seat, 1,000,000 tokens bersama |
| `business` | Rp 299.000/month, 5,000,000 tokens |

### Models

| Value | Provider | Notes |
|-------|----------|-------|
| `claude-haiku-3-5` | Anthropic | Fast, cost-efficient. All plans |
| `claude-sonnet-4` | Anthropic | High quality. Pro+ only |
| `gpt-4o-mini` | OpenAI | Fast, cost-efficient. All plans |
| `gpt-4o` | OpenAI | High quality. Pro+ only |
| `gemini-flash-2` | Google | Very fast. All plans |
| `gemini-pro-2` | Google | High quality. Pro+ only |

### Output Formats

| Value | Description |
|-------|-------------|
| `plain_text` | Raw text, no formatting |
| `markdown` | Markdown with headers, bold, lists |
| `bullet_list` | Bulleted list, one item per line |
| `numbered_list` | Numbered list |
| `json` | Valid JSON output |
| `table` | Markdown table format |

### Context Window

| Value | Description |
|-------|-------------|
| `selected_only` | Only the selected text is sent |
| `include_surrounding` | Includes surrounding paragraph for context |
| `full_document` | Full clipboard content (Pro+ only) |

### Skill Categories

| Value | Display Name |
|-------|-------------|
| `customer_service` | Customer Service |
| `finance` | Keuangan & Akuntansi |
| `design` | Desain |
| `it` | IT & Teknologi |
| `legal` | Hukum & Kontrak |
| `marketing` | Pemasaran |
| `translation` | Terjemahan |
| `writing` | Penulisan & Editing |
| `hr` | SDM & HR |
| `productivity` | Produktivitas |
| `developer` | Developer |
| `social_media` | Media Sosial |

### Payment Methods (Midtrans)

| Value | Display Name |
|-------|-------------|
| `gopay` | GoPay |
| `ovo` | OVO |
| `dana` | DANA |
| `shopeepay` | ShopeePay |
| `qris` | QRIS |
| `bca_va` | BCA Virtual Account |
| `mandiri_va` | Mandiri Virtual Account |
| `bni_va` | BNI Virtual Account |
| `bri_va` | BRI Virtual Account |
| `permata_va` | Permata Virtual Account |
| `credit_card` | Kartu Kredit / Debit |
| `indomaret` | Indomaret |
| `alfamart` | Alfamart |

### Subscription Status

| Value | Description |
|-------|-------------|
| `active` | Subscription is active and paid |
| `cancelled` | Cancelled, active until period end |
| `expired` | Period ended, no renewal |
| `past_due` | Payment failed, grace period active |
| `paused` | Paused by user (Post-MVP) |

### User Status

| Value | Description |
|-------|-------------|
| `pending_verification` | Registered but email not yet verified |
| `active` | Verified and active |
| `suspended` | Suspended by admin (ToS violation) |
| `deletion_pending` | Soft-deleted, in 30-day grace period |

---

## 13. Pagination

All paginated endpoints accept these query parameters and return a `meta` object:

**Request Parameters:**

| Parameter | Type | Default | Max | Description |
|-----------|------|---------|-----|-------------|
| `page` | integer | `1` | — | Page number (1-indexed) |
| `per_page` | integer | `20` | `100` | Items per page |

**Response Meta:**

```json
"meta": {
  "page": 2,
  "per_page": 20,
  "total": 847,
  "total_pages": 43,
  "has_next": true,
  "has_prev": true
}
```

**Cursor-based pagination** (for usage log, high-volume endpoints):

```
GET /billing/usage?cursor=eyJpZCI6InVzYWdlLXV1aWQtMTAwIn0=&per_page=50
```

Response includes:

```json
"meta": {
  "next_cursor": "eyJpZCI6InVzYWdlLXV1aWQtMTUwIn0=",
  "prev_cursor": "eyJpZCI6InVzYWdlLXV1aWQtNTAifQ==",
  "per_page": 50,
  "has_next": true
}
```

---

## 14. Changelog

### v1.1.0 — 2026-05-22 (Improvement Report)

- **[BREAKING]** Hapus `token_balance_snapshot` dari JWT payload. Gunakan `GET /billing/balance` untuk balance terbaru.
- **[NEW]** `GET /skills/templates` sekarang mengembalikan `Cache-Control` dan `ETag` headers.
- **[NEW]** `POST /billing/topup` sekarang memerlukan header `Idempotency-Key`.
- **[NEW]** `GET /skills/templates` ditambahkan ke rate limit table (60 req/min per IP).
- **[NEW]** SSE stream sekarang mendukung event type `info` untuk notifikasi AI provider fallback.
- **[NEW]** Plans: trial tokens diubah dari 20.000 menjadi **50.000**.
- **[NEW]** Plans: tambah plan `pro_team` (Rp 99.000 + Rp 25.000/seat).
- **[NEW]** Proper SSE buffer parsing untuk handle partial frames dan comment lines.

### v1.0.0 — 2026-05-22

Initial release. Covers all MVP endpoints:

- Auth: register, verify-otp, login, refresh, logout, forgot-password, reset-password
- User: profile CRUD, email change, password change, session management, account deletion
- Billing: balance, usage history, payment history, plans, top-up, subscribe, cancel, auto-topup
- Prompt: SSE streaming endpoint with cancellation support
- Skills: server-side template listing
- Webhooks: Midtrans payment notification
- Health: liveness, readiness, version

---

*Jack API Reference v1.1.0 — Confidential. For internal and licensed integration use only.*  
*Questions: engineering@hijack.id*
