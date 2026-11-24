---
title: DemandLens API
emoji: 🔍
colorFrom: indigo
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# DemandLens API

FastAPI backend for **DemandLens** — "See demand before you spend."

Real demand signal from Wikipedia pageviews (no fabricated numbers; honest
`insufficient_data` when a product has no public signal), persisted to Postgres
(Supabase) via SQLAlchemy.

## Endpoints
- `GET /health` — service check
- `GET /api/demand?q=<product>` — demand verdict (real signal, saved to DB)
- `GET /api/history?limit=` — recent analyses (proves persistence)
- `GET /api/stats` — aggregate stats
- `GET /docs` — interactive API docs

## Config (environment / Space secrets)
- `DATABASE_URL` — Supabase session-pooler URL (no password needed here)
- `DB_PASSWORD` — Supabase database password (injected + URL-encoded safely)
- `ALLOW_ORIGINS` — comma-separated frontend origins (defaults to `*`)
