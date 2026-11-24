"""
DemandLens API — FastAPI entry point.

Run (from the backend/ folder):
    uvicorn app.main:app --reload
Docs:  http://localhost:8000/docs
"""
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from . import __version__, db
from .demand import analyze_demand
from .models import DemandResult

# CORS origins from env (comma-separated). Default "*" for the demo; set
# ALLOW_ORIGINS to the frontend URL(s) in production.
_ALLOW_ORIGINS = [o.strip() for o in os.environ.get("ALLOW_ORIGINS", "*").split(",") if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        db.init_db()      # create tables on startup
    except Exception as exc:  # never let a DB hiccup stop the API from booting
        print(f"[startup] db.init_db() failed, continuing without it: {exc}")
    yield


app = FastAPI(
    title="DemandLens API",
    version=__version__,
    description="See demand before you spend — product/niche demand scoring.",
    lifespan=lifespan,
)

# Dev CORS: let the local frontend call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=_ALLOW_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok", "service": "DemandLens API", "version": __version__}


@app.get("/api/demand", response_model=DemandResult, tags=["demand"])
def demand(q: str = Query(..., min_length=2, description="Product or niche to check")):
    """Module 1 — Demand Radar: return a demand verdict for a product/niche.

    Real signal from Wikipedia pageviews; the result is saved to the database.
    """
    return analyze_demand(q)


@app.get("/api/history", tags=["demand"])
def history(limit: int = Query(10, ge=1, le=50)):
    """Recent analyses saved in the database (proves persistence)."""
    return {"items": db.recent_analyses(limit)}


@app.get("/api/stats", tags=["demand"])
def stats():
    """Aggregate stats over stored analyses."""
    return db.stats()
