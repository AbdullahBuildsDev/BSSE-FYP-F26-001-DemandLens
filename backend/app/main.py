"""
DemandLens API — FastAPI entry point.

Run (from the backend/ folder):
    uvicorn app.main:app --reload
Docs:  http://localhost:8000/docs
"""
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import __version__, ai, db
from .audit import audit_csv
from .demand import analyze_demand
from .models import DemandResult, ListingRewrite, RewriteRequest, StoreAudit, TrendingResult
from .shopify import audit_shopify_store
from .trending import get_trending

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


@app.post("/api/audit", response_model=StoreAudit, tags=["audit"])
async def audit(request: Request, store: str = Query(None, description="Optional store name")):
    """Service 2 — Store Audit: send a Shopify product-export CSV as the raw request
    body (text/csv) and get back a per-product Keep/Fix/Drop audit + store health.
    """
    raw = (await request.body()).decode("utf-8", errors="replace")
    return audit_csv(raw, store_name=store)


class ShopifyConnect(BaseModel):
    shop: str = Field(..., description="Store domain, e.g. your-store.myshopify.com")
    token: str = Field(..., description="Admin API access token (used once, never stored)")
    store: str | None = Field(None, description="Optional display name")


@app.post("/api/connect/shopify", response_model=StoreAudit, tags=["audit"])
def connect_shopify(body: ShopifyConnect):
    """Live-connect a Shopify store: pull its real products via the Admin API and
    return the same Keep/Fix/Drop audit. The token is used only for this request
    and is never stored or logged.
    """
    return audit_shopify_store(body.shop, body.token, store_name=body.store)


@app.post("/api/rewrite", response_model=ListingRewrite, tags=["audit"])
def rewrite(body: RewriteRequest):
    """Service 2 — AI listing rewrite: turn a weak product listing into an
    improved SEO title + benefit-led description + selling-point bullets.
    Uses Gemini when a key is set, otherwise a grounded draft (never fabricates
    specs). Called on-demand per product from the Store Audit table.
    """
    try:
        out = ai.rewrite_listing(body.title, body.description, body.issues)
        return ListingRewrite(**out)
    except Exception as exc:
        return ListingRewrite(status="error", message=f"Rewrite failed: {exc}")


@app.get("/api/trending", response_model=TrendingResult, tags=["trending"])
def trending(refresh: bool = Query(False, description="Force a fresh scan (bypass 12h cache)")):
    """Module 3 — Trending: rising consumer niches right now, ranked by real
    Wikipedia year-over-year growth, with check-it-yourself evidence links."""
    return get_trending(force=refresh)


@app.get("/api/history", tags=["demand"])
def history(limit: int = Query(10, ge=1, le=50)):
    """Recent analyses saved in the database (proves persistence)."""
    return {"items": db.recent_analyses(limit)}


@app.get("/api/stats", tags=["demand"])
def stats():
    """Aggregate stats over stored analyses."""
    return db.stats()
