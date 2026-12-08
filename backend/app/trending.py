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
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from typing import List, Optional

from . import scoring
from .models import EvidenceLink, TrendingItem, TrendingResult
from .signals import get_demand_signal

_SCAN_WORKERS = 12        # parallel Wikipedia fetches (I/O bound, safe under rate limits)

# Curated universe of consumer niches grouped by category. Every entry (a) is a
# product sellers actually source and (b) resolves to a real Wikipedia article so
# the demand signal stays real. Categories power the UI filters + quadrant colors.
_SEED_CATEGORIES: dict[str, list[str]] = {
    "Fitness": [
        "resistance bands", "massage gun", "yoga mat", "foam roller", "kettlebell",
        "creatine", "protein powder", "treadmill", "dumbbell", "jump rope",
        "pickleball", "exercise bike", "pull up bar", "ab roller", "cold plunge",
        "weightlifting belt", "running shoes", "compression socks",
    ],
    "Home": [
        "robot vacuum", "air purifier", "weighted blanket", "humidifier", "mini fridge",
        "standing desk", "led strip lights", "smart doorbell", "space heater", "dehumidifier",
        "memory foam pillow", "blackout curtains", "indoor plant", "essential oil diffuser",
        "smart plug", "security camera", "cordless vacuum", "robot mop",
    ],
    "Kitchen": [
        "air fryer", "espresso machine", "portable blender", "electric kettle", "sous vide",
        "cold brew", "stand mixer", "rice cooker", "ice maker", "food dehydrator",
        "milk frother", "nugget ice maker", "pizza oven", "waffle maker", "reusable water bottle",
    ],
    "Tech": [
        "smartwatch", "wireless earbuds", "mechanical keyboard", "power bank", "dash cam",
        "e-reader", "noise-cancelling headphones", "smart ring", "projector", "action camera",
        "gaming chair", "ring light", "portable monitor", "webcam", "bluetooth speaker",
        "gaming mouse", "tablet stand", "wireless charger",
    ],
    "Beauty": [
        "electric toothbrush", "water flosser", "hair dryer brush", "nail drill",
        "led face mask", "gua sha", "jade roller", "hair straightener brush",
        "beard trimmer", "facial steamer", "hair removal device", "scalp massager",
    ],
    "Outdoor": [
        "electric bike", "electric scooter", "solar generator", "camping tent",
        "portable power station", "cooler", "hammock", "trail camera",
        "fishing rod", "paddle board", "hiking backpack", "camping stove",
    ],
    "Lifestyle": [
        "blue light glasses", "posture corrector", "travel backpack", "sewing machine",
        "label maker", "bidet", "smart scale", "weighted vest", "sleep mask",
        "journal", "fountain pen", "polaroid camera", "record player", "desk organizer",
    ],
    "Pets": [
        "pet camera", "automatic pet feeder", "dog harness", "cat water fountain",
        "pet grooming kit", "dog bed", "litter box", "pet carrier",
    ],
}
_SEED_NICHES = [(n, cat) for cat, lst in _SEED_CATEGORIES.items() for n in lst]

_CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", ".cache")
_CACHE_KEY = "trending_v3"
_TTL = 12 * 3600          # 12 hours
_TOP_N = 12              # how many trending items to surface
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


def _opportunity(score: int, yoy: float) -> int:
    """Composite 0-100: growth-weighted (catch it early) + current demand floor."""
    growth_component = max(0.0, min(100.0, yoy))     # cap runaway growth at 100
    opp = 0.6 * growth_component + 0.4 * score
    return int(round(max(0.0, min(100.0, opp))))


def _scan_one(entry: tuple[str, str]) -> Optional[dict]:
    """Scan a single (niche, category). Returns a candidate dict or None."""
    niche, category = entry
    try:
        signal, _source, _meta = get_demand_signal(niche)
    except Exception:
        return None
    if signal is None:
        return None
    idx = signal.get("monthly_index")
    if not idx:
        return None
    score = scoring.demand_score(idx)
    yoy = scoring.index_yoy_pct(idx)
    stage = scoring.classify_lifecycle(idx, yoy)
    direction = scoring.trend_direction(idx)
    if stage in _RISING_STAGES and yoy > 0:
        return {
            "query": niche, "category": category, "topic": signal["article"],
            "score": score, "yoy": yoy, "stage": stage, "direction": direction,
            "sparkline": idx[-12:],
        }
    return None


def _compute() -> TrendingResult:
    # Parallel scan — I/O bound Wikipedia fetches, so threads cut ~150 lookups
    # from minutes to seconds. Still well under the API's rate limits.
    candidates: list[dict] = []
    with ThreadPoolExecutor(max_workers=_SCAN_WORKERS) as pool:
        for res in pool.map(_scan_one, _SEED_NICHES):
            if res is not None:
                candidates.append(res)
    scanned = len(_SEED_NICHES)

    candidates.sort(key=lambda c: c["yoy"], reverse=True)
    top = candidates[:_TOP_N]

    items: List[TrendingItem] = []
    for c in top:
        items.append(TrendingItem(
            query=c["query"], topic=c["topic"], category=c["category"],
            demand_score=c["score"], growth_pct=round(c["yoy"], 1),
            opportunity=_opportunity(c["score"], c["yoy"]),
            lifecycle_stage=c["stage"], trend_direction=c["direction"],
            sparkline=c["sparkline"], why=_why(c["stage"], c["yoy"], c["direction"]),
            evidence=_evidence(c["query"]),
        ))

    cats = sorted({c["category"] for c in top})

    if not items:
        return TrendingResult(
            status="insufficient_data",
            message="No rising niches detected right now. Check back later.",
            generated_at=datetime.now(timezone.utc).isoformat(),
            scanned=scanned, categories=[], items=[],
        )
    return TrendingResult(
        status="ok",
        generated_at=datetime.now(timezone.utc).isoformat(),
        scanned=scanned, categories=cats, items=items,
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
