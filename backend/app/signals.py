"""
Market-signal collection — REAL data only.

Module 1 (Demand Radar) builds the search-interest signal from the
**Wikipedia Pageviews API** (free, keyless, real public-interest data):

    query  -> best-matching Wikipedia article  (MediaWiki opensearch)
           -> daily pageviews, last 84 days     (Wikimedia Pageviews REST)
           -> 12 weekly totals (real counts)
           -> 0-100 popularity index (log-scaled)

There is **no fake/sample fallback**. If a product has no Wikipedia article or
too little traffic to be a real signal, we return `None` and the caller reports
an honest "insufficient public signal" state instead of inventing a number.

Results are cached on disk (24h) so repeat queries are instant and we stay well
under Wikimedia's rate limits.
"""
import hashlib
import json
import math
import os
import ssl
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Tuple

# Verified TLS context. Prefer certifi's CA bundle (fixes macOS python.org
# "CERTIFICATE_VERIFY_FAILED"); fall back to the system default elsewhere.
try:
    import certifi
    _SSL_CTX: Optional[ssl.SSLContext] = ssl.create_default_context(cafile=certifi.where())
except Exception:
    _SSL_CTX = ssl.create_default_context()

# Wikimedia REQUIRES a descriptive User-Agent, otherwise requests are blocked.
_UA = (
    "DemandLens/1.0 (FYP BSSE-F26-001; educational demand-research tool; "
    "contact: demandlens.fyp@example.com) python-urllib"
)

# Calibration: ~100k weekly pageviews maps to index ~100 (log scale).
# Documented constant so the popularity index is reproducible and defensible.
_REF_WEEKLY_VIEWS = 100_000.0

# Below this total over 12 weeks we treat the signal as too weak to be real.
_MIN_TOTAL_VIEWS = 120  # avg < ~10 views/week -> insufficient

_CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", ".cache")
_CACHE_TTL = 60 * 60 * 24  # 24 hours


# --------------------------------------------------------------------------- #
# HTTP + cache helpers
# --------------------------------------------------------------------------- #
def _http_get_json(url: str, timeout: int = 12):
    req = urllib.request.Request(
        url, headers={"User-Agent": _UA, "Accept": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=timeout, context=_SSL_CTX) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _cache_path(key: str) -> str:
    os.makedirs(_CACHE_DIR, exist_ok=True)
    h = hashlib.sha256(key.lower().strip().encode()).hexdigest()[:16]
    return os.path.join(_CACHE_DIR, f"wiki_{h}.json")


def _cache_get(key: str) -> Optional[dict]:
    path = _cache_path(key)
    try:
        if os.path.exists(path) and (time.time() - os.path.getmtime(path)) < _CACHE_TTL:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
    except Exception:
        pass
    return None


def _cache_put(key: str, value: dict) -> None:
    try:
        with open(_cache_path(key), "w", encoding="utf-8") as f:
            json.dump(value, f)
    except Exception:
        pass


# --------------------------------------------------------------------------- #
# Wikipedia resolution + pageviews
# --------------------------------------------------------------------------- #
def _resolve_article(query: str) -> Optional[str]:
    """
    Best-matching English Wikipedia article title for a query (or None).

    Uses full-text search (list=search) so descriptive queries resolve to their
    category article (e.g. "ergonomic office chair" -> "Office chair"); this also
    gives automatic head-term normalisation. Falls back to prefix search.
    """
    # 1) Relevance full-text search — handles multi-word descriptive queries.
    search_url = (
        "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json"
        "&srlimit=1&srnamespace=0&srsearch=" + urllib.parse.quote(query)
    )
    try:
        data = _http_get_json(search_url)
        hits = data.get("query", {}).get("search", [])
        if hits:
            return hits[0]["title"]
    except Exception:
        pass

    # 2) Fallback: prefix/opensearch.
    os_url = (
        "https://en.wikipedia.org/w/api.php?action=opensearch&format=json"
        "&limit=1&redirects=resolve&search=" + urllib.parse.quote(query)
    )
    try:
        data = _http_get_json(os_url)
        titles = data[1] if isinstance(data, list) and len(data) > 1 else []
        return titles[0] if titles else None
    except Exception:
        return None


def _fetch_daily_pageviews(article: str) -> Optional[List[Tuple[str, int]]]:
    """List of (YYYYMMDD, views) for the article over the last 84 days, or None."""
    end = datetime.now(timezone.utc).date() - timedelta(days=1)
    start = end - timedelta(days=83)  # 84 days == 12 weeks
    art = urllib.parse.quote(article.replace(" ", "_"), safe="")
    url = (
        "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/"
        "en.wikipedia/all-access/user/"
        f"{art}/daily/{start.strftime('%Y%m%d')}/{end.strftime('%Y%m%d')}"
    )
    try:
        data = _http_get_json(url)
        items = data.get("items", []) if isinstance(data, dict) else []
        if not items:
            return None
        return [(it["timestamp"][:8], int(it["views"])) for it in items]
    except Exception:
        return None


def _weekly_buckets(daily: List[Tuple[str, int]], weeks: int = 12) -> List[int]:
    """Aggregate daily views into `weeks` consecutive 7-day totals (real counts)."""
    by_day: Dict[str, int] = {}
    for day, views in daily:
        by_day[day] = by_day.get(day, 0) + views
    days = sorted(by_day.keys())
    if not days:
        return [0] * weeks
    start = datetime.strptime(days[0], "%Y%m%d").date()
    buckets = [0] * weeks
    for day, views in by_day.items():
        wi = (datetime.strptime(day, "%Y%m%d").date() - start).days // 7
        if 0 <= wi < weeks:
            buckets[wi] += views
    return buckets


def _to_index(weekly_views: List[int]) -> List[int]:
    """Map real weekly pageviews to a 0-100 popularity index (log-scaled)."""
    denom = math.log10(_REF_WEEKLY_VIEWS)
    out: List[int] = []
    for v in weekly_views:
        idx = (math.log10(v + 1) / denom) * 100.0
        out.append(int(max(0, min(100, round(idx)))))
    return out


# --------------------------------------------------------------------------- #
# Public API
# --------------------------------------------------------------------------- #
def get_interest_series(query: str, n: int = 12) -> Tuple[Optional[List[int]], str, dict]:
    """
    Return (series | None, source, meta).

    source == "wikipedia_pageviews"  -> `series` is a real 0-100 index (len n).
    source == "insufficient_data"    -> `series` is None (no fake fallback).
    `meta` carries the resolved article, total/avg views, or the reason.
    """
    key = query.lower().strip()

    cached = _cache_get(key)
    if cached is not None:
        if cached.get("source") == "wikipedia_pageviews":
            return cached["series"], "wikipedia_pageviews", cached.get("meta", {})
        return None, "insufficient_data", cached.get("meta", {})

    article = _resolve_article(query)
    if not article:
        meta = {"reason": "no_article"}
        _cache_put(key, {"source": "insufficient_data", "meta": meta})
        return None, "insufficient_data", meta

    daily = _fetch_daily_pageviews(article)
    if not daily:
        meta = {"reason": "no_pageviews", "article": article}
        _cache_put(key, {"source": "insufficient_data", "meta": meta})
        return None, "insufficient_data", meta

    weekly = _weekly_buckets(daily, weeks=n)
    total = sum(weekly)
    if total < _MIN_TOTAL_VIEWS:
        meta = {"reason": "too_low", "article": article, "total_views": total}
        _cache_put(key, {"source": "insufficient_data", "meta": meta})
        return None, "insufficient_data", meta

    series = _to_index(weekly)
    meta = {"article": article, "total_views": total, "avg_weekly": round(total / n)}
    _cache_put(key, {"source": "wikipedia_pageviews", "series": series, "meta": meta})
    return series, "wikipedia_pageviews", meta
