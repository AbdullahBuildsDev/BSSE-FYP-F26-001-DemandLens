# Deploying DemandLens

Live, end-to-end, one URL. Three pieces:

```
Frontend (web/, Next.js static export)
   demandlens.pages.dev/      → homepage (landing)
   demandlens.pages.dev/app   → dashboard (Demand Research)
            │  client-side fetch
            ▼
Backend (backend/, FastAPI + Python)
   https://demandlens-api-ol52.onrender.com
   real Wikipedia pageviews signal (no fabricated numbers)
            │
            ▼
Database  → Supabase Postgres (every analysis persisted)
```

## Frontend — Cloudflare Pages (`demandlens` project)

Git-connected to `AbdullahBuildsDev/BSSE-FYP-F26-001-DemandLens`, **auto-deploys on push to `main`**.

Build configuration (Pages → Settings → Build):
- **Framework preset:** Next.js (Static HTML Export)
- **Build command:** `npx next build`
- **Build output directory:** `out`
- **Root directory:** `web`
- **Production branch:** `main`
- Node pinned via `web/.node-version` (20).

The frontend calls the backend via `web/lib/api.ts` → `API_BASE`
(default = the Render URL; override with `NEXT_PUBLIC_API_BASE`).

## Backend — Render (`demandlens-api` web service, free)

- Root directory `backend`, start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Deploys from branch `abdullah/backend`, auto-deploy on push.
- Env vars: `DATABASE_URL` (Supabase session-pooler URL, no password) and
  `DB_PASSWORD` (raw; the app URL-encodes it). TLS verified against the
  bundled `backend/app/supabase_ca.pem` (Supabase Root 2021 CA).
- Free instance sleeps after ~15 min idle → first request ~50s (warm it before a demo).

## Local development

```bash
# backend  (:8000)
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt && uvicorn app.main:app --reload

# frontend (:3000)  — set web/.env.local = NEXT_PUBLIC_API_BASE=http://localhost:8000
cd web && npm install && npm run dev
```
