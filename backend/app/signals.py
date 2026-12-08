"""
Market-signal collection — REAL data only.

Module 1 (Demand Radar) builds the search-interest signal from the
**Wikipedia Pageviews API** (free, keyless, real public-interest data):

    query  -> best-matching Wikipedia article   (MediaWiki search)
           -> ~24 months of MONTHLY pageviews    (Wikimedia Pageviews REST)
           -> 0-100 popularity index (log-scaled)
           -> trend / year-over-year / seasonality

A longer window (2 years, monthly) is what makes the lifecycle stage, the
growth read and the seasonality chart *real* — a 12-week window is flat for
most established products. There is **no fake/sample fallback**: if a product
has no Wikipedia article or too little traffic, we return None and the caller
reports an honest "insufficient public signal" state.

Results are cached on disk (24h) so repeat queries are instant and we stay
well under Wikimedia's rate limits.
"""
import calendar
import hashlib
import json
import math
import os
import ssl
import time
import urllib.parse
import urllib.request
from datetime import date, datetime, timezone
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

# Calibration (log scale). Absolute: ~400k monthly views -> index ~100.
# Share: article's views per billion of en.wikipedia traffic -> index ~100.
_REF_MONTHLY_VIEWS = 400_000.0
_REF_SHARE_PB = 60_000.0
_TOTALS_KEY = "__en_wiki_totals__"

# How much history to pull, and the minimum traffic to count as a real signal.
_MONTHS_HISTORY = 48
_MIN_TOTAL_VIEWS = 2_000          # across the whole window
_MIN_MONTHS = 6                   # need at least this many months of data

_CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", ".cache")
_CACHE_TTL = 60 * 60 * 24  # 24 hours
_CACHE_VER = "v4"          # bump to invalidate old-shape cache entries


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
    h = hashlib.sha256((_CACHE_VER + "|" + key.lower().strip()).encode()).hexdigest()[:16]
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
    """Best-matching English Wikipedia article title for a query (or None)."""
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


def _months_back(d: date, m: int) -> date:
    y, mo = d.year, d.month - m
    while mo <= 0:
        mo += 12
        y -= 1
    return date(y, mo, 1)


def _fetch_monthly_pageviews(article: str) -> Optional[List[Tuple[str, int]]]:
    """List of ('YYYYMM', views) monthly totals over ~24 months, or None."""
    end = date.today().replace(day=1)                 # first of current month
    start = _months_back(end, _MONTHS_HISTORY + 1)
    art = urllib.parse.quote(article.replace(" ", "_"), safe="")
    url = (
        "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/"
        "en.wikipedia/all-access/user/"
        f"{art}/monthly/{start.strftime('%Y%m%d')}/{end.strftime('%Y%m%d')}"
    )
    try:
        data = _http_get_json(url)
        items = data.get("items", []) if isinstance(data, dict) else []
        if not items:
            return None
        return [(it["timestamp"][:6], int(it["views"])) for it in items]
    except Exception:
        return None


def _to_index(views: int) -> int:
    """Map one month's pageviews to a 0-100 popularity index (log-scaled)."""
    denom = math.log10(_REF_MONTHLY_VIEWS)
    idx = (math.log10(views + 1) / denom) * 100.0
    return int(max(0, min(100, round(idx))))


def _to_index_share(share_pb: float) -> int:
    """Index from the article's share of total traffic (views per billion)."""
    denom = math.log10(_REF_SHARE_PB)
    idx = (math.log10(share_pb + 1) / denom) * 100.0
    return int(max(0, min(100, round(idx))))


def _fetch_total_monthly() -> Dict[str, int]:
    """Total en.wikipedia monthly pageviews ({'YYYYMM': views}); cached globally.

    Dividing an article's views by this removes Wikipedia's platform-wide
    traffic drift, so the signal reflects *relative* interest over time.
    """
    cached = _cache_get(_TOTALS_KEY)
    if cached and cached.get("totals"):
        return {k: int(v) for k, v in cached["totals"].items()}
    end = date.today().replace(day=1)
    start = _months_back(end, _MONTHS_HISTORY + 2)
    url = (
        "https://wikimedia.org/api/rest_v1/metrics/pageviews/aggregate/"
        "en.wikipedia/all-access/user/monthly/"
        f"{start.strftime('%Y%m%d')}/{end.strftime('%Y%m%d')}"
    )
    try:
        data = _http_get_json(url)
        items = data.get("items", []) if isinstance(data, dict) else []
        totals = {it["timestamp"][:6]: int(it["views"]) for it in items}
        if totals:
            _cache_put(_TOTALS_KEY, {"totals": totals})
        return totals
    except Exception:
        return {}


def _month_label(yyyymm: str) -> str:
    y, m = int(yyyymm[:4]), int(yyyymm[4:6])
    return f"{calendar.month_abbr[m]} '{str(y)[2:]}"


# --------------------------------------------------------------------------- #
# Public API
# --------------------------------------------------------------------------- #
def get_demand_signal(query: str) -> Tuple[Optional[dict], str, dict]:
    """
    Return (signal | None, source, meta).

    `signal` (when source == "wikipedia_pageviews") is a dict:
        article            resolved Wikipedia title
        monthly_views      raw monthly pageviews (chronological)
        monthly_index      0-100 index per month (chronological)
        month_labels       e.g. ["Dec '24", "Jan '25", ...]
        yoy_this / yoy_last  last-12 vs previous-12 monthly index (aligned)
        seasonality        avg index per calendar month (Jan..Dec)
        total_views, avg_monthly_views, months
    """
    key = query.lower().strip()

    cached = _cache_get(key)
    if cached is not None:
        if cached.get("source") == "wikipedia_pageviews":
            return cached["signal"], "wikipedia_pageviews", cached.get("meta", {})
        return None, "insufficient_data", cached.get("meta", {})

    article = _resolve_article(query)
    if not article:
        meta = {"reason": "no_article"}
        _cache_put(key, {"source": "insufficient_data", "meta": meta})
        return None, "insufficient_data", meta

    monthly = _fetch_monthly_pageviews(article)
    if not monthly or len(monthly) < _MIN_MONTHS:
        meta = {"reason": "no_pageviews", "article": article}
        _cache_put(key, {"source": "insufficient_data", "meta": meta})
        return None, "insufficient_data", meta

    # Drop the most recent month if it is clearly partial (<40% of the prior
    # month) so an incomplete current month doesn't look like a crash.
    if len(monthly) >= 2 and monthly[-1][1] < 0.4 * max(1, monthly[-2][1]):
        monthly = monthly[:-1]

    months = [ym for ym, _ in monthly]
    views = [v for _, v in monthly]
    total = sum(views)
    if total < _MIN_TOTAL_VIEWS:
        meta = {"reason": "too_low", "article": article, "total_views": total}
        _cache_put(key, {"source": "insufficient_data", "meta": meta})
        return None, "insufficient_data", meta

    # Index = share of total en.wikipedia traffic (drift-free). Fall back to the
    # absolute log index only if the totals feed is unavailable.
    totals = _fetch_total_monthly()
    if totals and all(totals.get(ym, 0) > 0 for ym in months):
        index = [_to_index_share(v / totals[ym] * 1e9) for ym, v in zip(months, views)]
    else:
        index = [_to_index(v) for v in views]

    # Year-over-year: align the last 12 months against the previous 12.
    yoy_this = index[-12:] if len(index) >= 12 else index[:]
    yoy_last = index[-24:-12] if len(index) >= 24 else []

    # Seasonality: average index per calendar month (1..12).
    by_cal: Dict[int, List[int]] = {}
    for ym, idx in zip(months, index):
        cm = int(ym[4:6])
        by_cal.setdefault(cm, []).append(idx)
    seasonality = [
        int(round(sum(by_cal[m]) / len(by_cal[m]))) if by_cal.get(m) else 0
        for m in range(1, 13)
    ]

    signal = {
        "article": article,
        "monthly_views": views,
        "monthly_index": index,
        "month_labels": [_month_label(m) for m in months],
        "yoy_this": yoy_this,
        "yoy_last": yoy_last,
        "seasonality": seasonality,
        "total_views": total,
        "avg_monthly_views": round(total / len(views)),
        "months": len(views),
    }
    meta = {"article": article, "total_views": total, "months": len(views)}
    _cache_put(key, {"source": "wikipedia_pageviews", "signal": signal, "meta": meta})
    return signal, "wikipedia_pageviews", meta


def get_interest_series(query: str, n: int = 12) -> Tuple[Optional[List[int]], str, dict]:
    """Back-compat shim: returns the recent `n`-month 0-100 index (or None)."""
    signal, source, meta = get_demand_signal(query)
    if signal is None:
        return None, source, meta
    idx = signal["monthly_index"][-n:]
    return idx, "wikipedia_pageviews", meta


# --------------------------------------------------------------------------- #
# Related niches — Google autocomplete (free, keyless REAL buyer-intent data)
# --------------------------------------------------------------------------- #
# Buyer-intent words that mark a suggestion as a *product/niche* worth a look
# (vs. an informational query like "how to ride an electric bike").
_INFO_PREFIXES = (
    "how ", "what ", "why ", "when ", "where ", "who ", "is ", "are ", "can ",
    "does ", "do ", "vs ", "meaning", "definition",
)
# Local/retail-intent noise — not useful *niche* ideas to research.
_NOISE_SUBSTR = (
    "near me", "nearby", "for sale", "olx", "price in", "second hand",
    "used ", "cheap", "coupon", "discount code",
)


def get_related_terms(query: str, limit: int = 8) -> List[str]:
    """Related product/niche terms from Google autocomplete — real search data.

    Returns a de-duplicated list of suggestion phrases (minus the query itself
    and pure how-to/question queries). Cached 24h. Never fabricated: on any
    failure we return an empty list and the caller simply shows no chips.
    """
    key = "related|" + query.lower().strip()
    cached = _cache_get(key)
    if cached is not None:
        return cached.get("terms", [])

    q = urllib.parse.quote(query)
    # gl=us keeps suggestions on the US market (consistent with the Meta Ad
    # Library / Amazon.com evidence links), not the server's host country.
    url = f"https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q={q}"
    terms: List[str] = []
    try:
        data = _http_get_json(url)  # shape: [query, [suggestions...], ...]
        raw = data[1] if isinstance(data, list) and len(data) > 1 else []
        ql = query.lower().strip()
        seen = set()
        for s in raw:
            s = (s or "").strip()
            sl = s.lower()
            if not s or sl == ql or sl in seen:
                continue
            if any(sl.startswith(p) for p in _INFO_PREFIXES):
                continue
            if any(n in sl for n in _NOISE_SUBSTR):
                continue
            if len(s) > 48:
                continue
            seen.add(sl)
            terms.append(s)
            if len(terms) >= limit:
                break
    except Exception:
        terms = []

    _cache_put(key, {"terms": terms})
    return terms
