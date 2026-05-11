# DentiBuddy API Reference (v1)

Base URL: `http://localhost:5000/api/v1`

All authenticated endpoints require: `Authorization: Bearer <accessToken>`
All responses follow: `{ success: boolean, data?: any, error?: { code, message, details? } }`

---

## Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | — | Register parent or dentist account |
| POST | `/auth/login` | — | Login → returns access token + refresh cookie |
| POST | `/auth/refresh` | — | Rotate access token using refresh token |
| POST | `/auth/logout` | — | Revoke refresh token |
| POST | `/auth/verify-email` | — | Activate account via email link |
| GET  | `/auth/me` | ✓ | Get current user profile |

**Password rules:** ≥8 chars, must contain uppercase, lowercase, and digit.
**Lockout:** 5 failed login attempts triggers a 15-minute lockout.
**MFA:** TOTP-based (Google Authenticator). When enabled, login requires `mfaToken`.

### POST /auth/signup
```json
// request
{
  "email": "parent@example.com",
  "password": "Strong1Pass",
  "fullName": "Priya Kumar",
  "phone": "+919876543210",
  "role": "parent"
}

// response 201
{ "success": true, "data": { "userId": "...", "message": "..." } }
```

### POST /auth/login
```json
// request
{ "email": "parent@example.com", "password": "Strong1Pass" }

// response 200 (also sets refreshToken httpOnly cookie)
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "user": { "_id": "...", "email": "...", "fullName": "...", "role": "parent", "mfaEnabled": false }
  }
}
```

---

## Children (parent-only)

| Method | Path | Description |
|---|---|---|
| POST   | `/children` | Create child profile |
| GET    | `/children` | List my children |
| GET    | `/children/:id` | Get one child |
| PATCH  | `/children/:id` | Update child |
| DELETE | `/children/:id` | Delete child |
| POST   | `/children/:id/brushing` | Log brushing → updates streak + points |

PHI fields (`medicalHistory`, `allergies`, `currentMedications`, `specialNeeds`, `insurancePolicyNumber`) are encrypted at rest via AES-256-GCM.

---

## Appointments

| Method | Path | Auth | Description |
|---|---|---|---|
| POST   | `/appointments` | parent | Book appointment (validates dentist availability + conflicts) |
| GET    | `/appointments/parent?status=upcoming` | parent | List parent's appointments |
| GET    | `/appointments/dentist?date=2026-05-13` | dentist | Dentist's day schedule |
| POST   | `/appointments/:id/cancel` | parent or dentist | Cancel with reason |
| PATCH  | `/appointments/:id/status` | dentist | Update lifecycle status |

Status state machine:
```
requested → confirmed → checked_in → in_progress → completed
        ↓                    ↓
        cancelled_by_*       no_show
```

---

## Emergency

| Method | Path | Description |
|---|---|---|
| POST | `/emergency/triage` | Run AI triage (rate limit 10 / 5min) |
| GET  | `/emergency/nearby?latitude&longitude&radiusKm` | Find nearby emergency-available pediatric dentists |
| GET  | `/emergency/triages` | History of triages for parent |
| PATCH | `/emergency/triages/:id/outcome` | Record what parent did (visited dentist, etc.) |

Triage response:
```json
{
  "triageId": "...",
  "triageLevel": "EMERGENCY" | "URGENT" | "ROUTINE" | "SELF_CARE",
  "confidence": 0.92,
  "summary": "...",
  "firstAid": ["...", "..."],
  "redFlags": [],
  "recommendation": "...",
  "shouldEscalate": true,
  "nearbyClinics": [...]
}
```

Hard-coded keywords (e.g. "cannot breathe", "knocked out permanent tooth") bypass the AI and force `EMERGENCY` — the AI is a copilot, not the only safeguard.

---

## AI Chatbot

| Method | Path | Description |
|---|---|---|
| POST | `/ai/chat` | Streaming SSE chatbot (rate limit 30 / min) |

Streams `data: {"delta":"..."}` events ending with `data: {"done":true}`.

---

## Realtime (Socket.io)

Connect with `auth: { token: <accessToken> }`.

| Event | Direction | Description |
|---|---|---|
| `teledentistry:join` | client → server | Join a video session room |
| `teledentistry:signal` | bidir | WebRTC SDP / ICE relay |
| `chat:message` | bidir | Direct user-to-user message |

---

## Error codes

| Code | HTTP | Meaning |
|---|---|---|
| `BAD_REQUEST` | 400 | Malformed request |
| `UNAUTHORIZED` | 401 | Missing/invalid token |
| `FORBIDDEN` | 403 | RBAC denied |
| `NOT_FOUND` | 404 | Resource missing |
| `CONFLICT` | 409 | Slot taken / duplicate |
| `VALIDATION_ERROR` | 422 | Zod schema failed |
| `RATE_LIMIT` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected |
