# DemandLens — Backend (FastAPI)

The data/ML engine. Currently implements **Module 1 — Demand Radar** (MVP):
collect a demand signal → score it → return a GO / WATCH / AVOID verdict with evidence.

## Run

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

- API: http://localhost:8000
- Interactive docs: http://localhost:8000/docs

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Service health check |
| GET | `/api/demand?q=<product>` | Demand verdict for a product/niche |

Example:
```bash
curl "http://localhost:8000/api/demand?q=ergonomic office chair"
```

## How it works

```
app/
├── main.py      FastAPI app + routes
├── models.py    response schema (DemandResult)
├── signals.py   REAL signal: Wikipedia Pageviews API (keyless) + 24h cache
├── scoring.py   data-analytics core (slope, growth, weighted demand score, lifecycle)
└── demand.py    Module 1 verdict + evidence layer
```

**Live data (real, no fakes):** the search-interest signal comes from the
**Wikipedia Pageviews API** — free, keyless, real public-interest counts. A query
is resolved to its best-matching article, the last 84 days of daily pageviews are
pulled and bucketed into 12 weekly totals, then mapped to a 0-100 popularity index
(log-scaled, `data_source: "wikipedia_pageviews"`, confidence `medium`).

There is **no sample/fake fallback**. If a product has no Wikipedia article or too
little traffic to be a real signal, the API returns `status: "insufficient_data"`
with every score field `null` and an honest message — it never invents a number.
Results are cached on disk for 24h (`backend/.cache/`, gitignored) so repeats are
instant and stay under Wikimedia's rate limits.

## Roadmap (next modules)
- **M2 — Lifecycle Classifier:** replace the rule-based stage with a supervised ML model + backtesting.
- **M3 — Niche Recommender:** embeddings/similarity over niches.
- **Engine:** Shopify/eBay/CSV connectors + store audit.
