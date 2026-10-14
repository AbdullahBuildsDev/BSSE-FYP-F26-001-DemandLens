"""
DemandLens API — FastAPI entry point.

Run (from the backend/ folder):
    uvicorn app.main:app --reload
Docs:  http://localhost:8000/docs
"""
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .demand import analyze_demand
from .models import DemandResult

app = FastAPI(
    title="DemandLens API",
    version=__version__,
    description="See demand before you spend — product/niche demand scoring.",
)

# Dev CORS: let the local frontend call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok", "service": "DemandLens API", "version": __version__}


@app.get("/api/demand", response_model=DemandResult, tags=["demand"])
def demand(q: str = Query(..., min_length=2, description="Product or niche to check")):
    """Module 1 — Demand Radar: return a demand verdict for a product/niche."""
    return analyze_demand(q)
