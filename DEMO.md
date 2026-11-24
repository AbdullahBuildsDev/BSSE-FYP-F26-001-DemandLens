# DemandLens — Service 1 (Demand Research) Demo Runbook

End-to-end, all-local demo: **frontend + backend + database**, every number real
(Wikipedia pageviews), with an honest "insufficient signal" state (no fake numbers).

## Start it (two terminals)

**Terminal 1 — backend (FastAPI + SQLite):**
```bash
cd DemandLens/backend
source .venv/bin/activate          # first time: python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
uvicorn app.main:app --port 8000
```
- API: http://localhost:8000  ·  Docs: http://localhost:8000/docs

**Terminal 2 — frontend (Next.js):**
```bash
cd DemandLens/web
npm install                        # first time only
npm run dev -- --port 3000
```
- App: http://localhost:3000/app
- (`web/.env.local` already points the frontend at `http://localhost:8000`.)

> Note: the first `npm run dev` prints a one-time Next.js upgrade notice and exits —
> just run the same command again and it starts normally.

## Demo script (what to show)

1. Open **http://localhost:3000/app** — top-right shows **API online** (frontend is
   talking to the backend).
2. Click **"wireless headphones"** (or type any consumer product) → full report:
   demand score, GO/WATCH/AVOID verdict, lifecycle stage, 12-week interest chart,
   signal breakdown, confidence = **Wikipedia interest (live)**, and evidence links.
3. Say: *"every number comes from real Wikipedia pageviews — no mock data."*
4. Type a niche model number (e.g. a full SKU) → **"Not enough public signal"** card.
   Say: *"when there's no real data, we say so — we never invent a score."*
5. Show the **database**: open http://localhost:8000/api/history — every search you
   just ran is stored. http://localhost:8000/api/stats shows totals.
6. Open http://localhost:8000/docs to show the live API contract (Swagger).

## Testing

```bash
cd DemandLens/backend && source .venv/bin/activate && pytest -q
```
8 tests cover the scoring math, the pageviews→index mapping, the database layer,
and both the "ok" and "insufficient_data" verdict paths.

## How it works (one line each)

- **Signal:** `app/signals.py` — resolves the query to a Wikipedia article, pulls 84
  days of real pageviews, buckets into 12 weeks, maps to a 0–100 index. 24h cache.
- **Score:** `app/scoring.py` — level + trend slope + consistency → 0–100 demand score;
  rule/ML lifecycle stage.
- **Verdict + evidence:** `app/demand.py` — GO/WATCH/AVOID + reasoning + evidence links.
- **Database:** `app/db.py` — every analysis saved to SQLite (`analyses` table);
  `/api/history` + `/api/stats` read it back. (Swaps to PostgreSQL for production.)
