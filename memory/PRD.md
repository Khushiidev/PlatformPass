# PlatformPass — PRD

## Problem Statement (original, verbatim summary)
PlatformPass is a **concept prototype** for Indian Railways that demonstrates a digital platform
ticket booking workflow. NOT an official IRCTC application. Built as a portfolio piece that
showcases product thinking, scalable architecture, and a full end-to-end workflow.
All railway, payment, SMS, and gate verification systems are **mocked** behind a Services
layer so they can be swapped for real APIs later.

## Stack (as adapted to Emergent platform)
- Backend: **FastAPI + MongoDB** (instead of Django + PostgreSQL; equivalent service-layer architecture)
- Frontend: **React + Tailwind + shadcn/ui** (Bootstrap-5-style govt theme)
- Auth: JWT (Bearer + bcrypt)
- QR: `qrcode` lib, embedded as data URL

## Architecture (services-first)
```
backend/
  server.py            # FastAPI entrypoint, includes /api routers
  db.py                # Mongo client + indexes
  auth.py              # JWT + bcrypt + get_current_user
  models.py            # Pydantic models
  seed.py              # admin/demo user + 10 stations + 6 mock PNRs
  routers/
    auth_router, stations_router, pnr_router,
    tickets_router, payments_router, gate_router, admin_router
  services/
    mock_railway.py    # PNR lookup (replace w/ IRCTC API)
    mock_payment.py    # Mock charge (replace w/ Razorpay)
    qr_service.py      # QR token + PNG data URL
```

## Personas
- **Visitor (user)** — books platform tickets to enter station.
- **Gate operator (any user)** — scans QR at gate (in real life would be staff).
- **Admin** — sees analytics, all tickets, scan history.

## Workflow
Login → Dashboard → Book Ticket (Station + Date + PNR + Purpose + Visitor)
→ Mock PNR verify → Mock Payment → QR Ticket generated & stored
→ Gate Scanner validates QR → Ticket marked USED (cannot be reused)

## v1 — Implemented (2026-02)
- [x] Auth: JWT register/login/me/update-profile
- [x] Mock PNR verification service (6 seeded PNRs)
- [x] Stations seed (10 major Indian stations)
- [x] Book Ticket flow (validations on date + persons + station)
- [x] Mock Payment + QR generation + valid_until window
- [x] Ticket detail page (QR image, download)
- [x] Ticket History (tabs: all/active/used/pending) + search
- [x] Gate Scanner (paste QR token, validate, mark USED, prevent reuse)
- [x] Admin Console (stats, daily revenue chart, top stations, all tickets, scan history)
- [x] Profile page
- [x] Landing page (govt-style, blue & white, IBM Plex Sans)
- [x] All routes protected; admin-only guard for /admin

## v2 — Backlog (P1)
- Notification system: SMS/Email mock + UI bell with unread badge
- Settings: dark mode toggle, language (Hindi/English) switch
- Bulk ticket booking for groups / corporate
- Visitor-side ticket sharing link (read-only)
- Camera-based QR scanning (BarcodeDetector / html5-qrcode)
- Refund flow for unused expired tickets
- Audit trail (AdminLog model)
- Cancellation policy + refund time window

## v3 — Backlog (P2)
- Replace MockRailwayService with real IRCTC PNR API (single-file swap)
- Replace MockPaymentService with Razorpay/UPI (single-file swap)
- Multi-station gate role-based access (each gate has its own login)
- Analytics: scan heatmap by hour-of-day, footfall by station
- PDF ticket download

## Credentials & Test Data
See `/app/memory/test_credentials.md`.
