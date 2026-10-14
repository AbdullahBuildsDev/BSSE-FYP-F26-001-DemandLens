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
├── signals.py   signal collection (Google Trends via pytrends, offline fallback)
├── scoring.py   data-analytics core (slope, growth, weighted demand score, lifecycle)
└── demand.py    Module 1 verdict + evidence layer
```

**Live data:** install `pytrends` (see `requirements.txt`) to pull real Google Trends.
Without it, the API returns deterministic **sample data** (`data_source: "sample_data"`,
confidence `low`) so it always runs for the demo.

## Roadmap (next modules)
- **M2 — Lifecycle Classifier:** replace the rule-based stage with a supervised ML model + backtesting.
- **M3 — Niche Recommender:** embeddings/similarity over niches.
- **Engine:** Shopify/eBay/CSV connectors + store audit.
