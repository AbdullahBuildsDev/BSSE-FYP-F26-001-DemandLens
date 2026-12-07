"""
Module 3 — Trending (rising-products feed).

Surfaces consumer niches whose public interest is **rising right now**, so a
seller can catch a product *before it saturates*. Same honesty rule as the rest
of DemandLens: REAL data only, no invented numbers.

The trending signal is **Wikipedia Pageviews** (reused from module 1): which
niches are growing, their demand score, lifecycle stage and year-over-year
momentum. For each item we also attach "check-it-yourself" evidence links
(Google Trends, Amazon, Reddit) so the seller can verify the buzz — we never
fake a social-mention count, and server-side social scraping (Reddit) is blocked
anyway, so we link out instead of guessing.

A niche is "trending" when its lifecycle is Emerging/Growing/Peaking AND its YoY
growth is positive; we rank by that growth. The whole feed is cached on disk
(12h) so the page is instant and we stay well under the API's rate limits.
"""
import hashlib
import json
import os
import time
import urllib.parse
from datetime import datetime, timezone
from typing import List, Optional

from . import scoring
from .models import EvidenceLink, TrendingItem, TrendingResult
from .signals import get_demand_signal

# Curated universe of consumer niches that (a) sellers actually source and
# (b) have a resolvable Wikipedia article so the signal is real.
_SEED_NICHES = [
    "air fryer", "standing desk", "electric scooter", "resistance bands",
    "smartwatch", "wireless earbuds", "mechanical keyboard", "robot vacuum",
    "portable blender", "weighted blanket", "massage gun", "dash cam",
    "power bank", "espresso machine", "gaming chair", "ring light",
    "electric bike", "e-reader", "noise-cancelling headphones", "smart ring",
    "solar generator", "yoga mat", "running shoes", "projector",
    "creatine", "matcha", "sunscreen", "reusable water bottle",
    "indoor plant", "pet camera", "cold plunge", "sewing machine",
    "action camera", "electric toothbrush", "air purifier", "smart doorbell",
    "cold brew", "protein powder", "foam roller", "kettlebell",
    "humidifier", "water flosser", "electric kettle", "sous vide",
    "label maker", "bidet", "smart scale", "travel backpack",
    "blue light glasses", "posture corrector", "led strip lights", "mini fridge",
    "car vacuum", "hair dryer brush", "nail drill", "pickleball",
]

_CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", ".cache")
_CACHE_KEY = "trending_v2"
_TTL = 12 * 3600          # 12 hours
_TOP_N = 9               # how many trending items to surface
_RISING_STAGES = ("Emerging", "Growing", "Peaking")


def _cache_path(key: str) -> str:
    os.makedirs(_CACHE_DIR, exist_ok=True)
    h = hashlib.sha1(key.encode("utf-8")).hexdigest()[:16]
    return os.path.join(_CACHE_DIR, f"trend_{h}.json")


def _cache_get(key: str, ttl: int) -> Optional[dict]:
    try:
        p = _cache_path(key)
        if not os.path.exists(p):
            return None
        if time.time() - os.path.getmtime(p) > ttl:
            return None
        with open(p, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def _cache_put(key: str, value: dict) -> None:
    try:
        with open(_cache_path(key), "w", encoding="utf-8") as f:
            json.dump(value, f)
    except Exception:
        pass


def _evidence(query: str) -> List[EvidenceLink]:
    """Check-it-yourself links so the seller can verify the buzz (no faked counts)."""
    q = urllib.parse.quote(query)
    return [
        EvidenceLink(source="Google Trends", label="Search trend",
                     url=f"https://trends.google.com/trends/explore?q={q}"),
        EvidenceLink(source="Amazon", label="Best sellers & demand",
                     url=f"https://www.amazon.com/s?k={q}"),
        EvidenceLink(source="Reddit", label="What people are saying",
                     url=f"https://www.reddit.com/search/?q={q}&sort=top&t=month"),
    ]


def _why(stage: str, growth: float, direction: str) -> str:
    sign = "+" if growth >= 0 else ""
    bits = [f"Public interest {sign}{growth:.0f}% YoY ({stage.lower()} stage)"]
    if direction:
        bits.append(f"{direction.lower()} trend")
    return " · ".join(bits) + "."


def _compute() -> TrendingResult:
    candidates = []
    scanned = 0
    for niche in _SEED_NICHES:
        signal, source, _meta = get_demand_signal(niche)
        scanned += 1
        if signal is None:
            continue
        idx = signal["monthly_index"]
        if not idx:
            continue
        score = scoring.demand_score(idx)
        yoy = scoring.index_yoy_pct(idx)
        stage = scoring.classify_lifecycle(idx, yoy)
        direction = scoring.trend_direction(idx)
        # "Trending" = rising, not yet saturated.
        if stage in _RISING_STAGES and yoy > 0:
            candidates.append({
                "query": niche, "topic": signal["article"], "score": score,
                "yoy": yoy, "stage": stage, "direction": direction,
                "sparkline": idx[-12:],
            })

    candidates.sort(key=lambda c: c["yoy"], reverse=True)
    top = candidates[:_TOP_N]

    items: List[TrendingItem] = []
    for c in top:
        items.append(TrendingItem(
            query=c["query"], topic=c["topic"], demand_score=c["score"],
            growth_pct=round(c["yoy"], 1), lifecycle_stage=c["stage"],
            trend_direction=c["direction"], sparkline=c["sparkline"],
            why=_why(c["stage"], c["yoy"], c["direction"]),
            evidence=_evidence(c["query"]),
        ))

    if not items:
        return TrendingResult(
            status="insufficient_data",
            message="No rising niches detected right now. Check back later.",
            generated_at=datetime.now(timezone.utc).isoformat(),
            scanned=scanned, items=[],
        )
    return TrendingResult(
        status="ok",
        generated_at=datetime.now(timezone.utc).isoformat(),
        scanned=scanned, items=items,
    )


def get_trending(force: bool = False) -> TrendingResult:
    if not force:
        cached = _cache_get(_CACHE_KEY, _TTL)
        if cached is not None:
            try:
                return TrendingResult(**cached)
            except Exception:
                pass
    result = _compute()
    # Only cache a healthy result so a transient empty run doesn't stick for 12h.
    if result.status == "ok":
        _cache_put(_CACHE_KEY, result.model_dump())
    return result
