LOC8 — GLEC Campus Room & Facility Finder (living spec)
What the app does
Mobile-first campus wayfinder for Gokaraju Lailavathi Engineering College (GLEC). Visitors (students, faculty, staff, parents) — usually arriving by scanning a campus QR code — can find any room across Blocks 1 & 2 (floors Ground–4).

/ — Hero (campus photo + scrim), instant search box (→ /search?q=…), 4 category cards with live counts, Block 1/2 quick-jump cards, frequently-needed quick links.
/search — Sticky search header + filter chips (Category, Block, Floor, Year) + instant text search over room number/name/category/block/floor/year; staggered room card grid; bottom sheet with badges, "How to get there" wayfinding hint, copy button.
/qr — QR signage studio: presets (full site, Block 1, Block 2, canteen, exam branch) or custom URL; printable sign (print CSS isolates #signage-print); Download PNG via hidden 1024px canvas; Print button.
/admin — PIN-gated room directory: stats cards, filterable table, Add/Edit dialog, Delete confirmation, sign out.
Data model (rooms collection — Room pydantic in backend/models/room.py,
TS mirror Room in frontend/src/lib/rooms.ts)

id: uuid4 string · room_number: str ("1101", "1201A", "1306,1307") · name: str
category: classroom | laboratory | admin | other
block: int (1|2) · floor: int (0=Ground..4) · year: int|null (classrooms only)
description: str (optional notes) Indexes (lib/db.py): unique id, compound (block, floor, room_number), category.
API (all on api_router under /api)
GET /api/rooms — public list, sorted block→floor→room_number
POST /api/rooms — admin (cookie) · PUT/DELETE /api/rooms/{id} — admin (cookie)
POST /api/admin/login {pin} → sets httpOnly cookie loc8_admin
POST /api/admin/logout · GET /api/admin/session → {authenticated}
Seed: cd /app/backend && python seed.py — non-destructive upsert of the 65 GLEC rooms transcribed from the client's original HTML prototype (id via $setOnInsert).
Auth
Simple admin PIN (env ADMIN_PIN in backend/.env, default loc8-admin). PIN → SHA-256 token stored as httpOnly cookie (never in JSON); mutating room routes check it via require_admin. No user-facing login.

Resilience
Frontend falls back to FALLBACK_ROOMS (full 65-room copy in lib/rooms.ts) when /api/rooms is unreachable — search/filters/QR keep working on the static CDN preview; amber banner marks offline mode.

Credentials
See memory/test_credentials.md — admin PIN loc8-admin.