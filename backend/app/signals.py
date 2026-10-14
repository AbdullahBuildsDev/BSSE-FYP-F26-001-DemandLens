"""
Market-signal collection.

Module 1 (Demand Radar) aggregates demand signals. For now we implement the
search-interest signal. It tries live Google Trends (pytrends) and gracefully
falls back to deterministic sample data so the API always responds offline.
"""
import hashlib
from typing import List, Tuple


def _sample_series(query: str, n: int = 12) -> List[int]:
    """Deterministic, stable-per-query search-interest series (offline fallback)."""
    seed = int(hashlib.sha256(query.lower().strip().encode()).hexdigest(), 16)
    base = 30 + seed % 40           # baseline interest 30-69
    slope = ((seed >> 8) % 7) - 3   # per-step drift -3..+3
    rng = seed
    out: List[int] = []
    for i in range(n):
        rng = (1103515245 * rng + 12345) & 0x7FFFFFFF
        noise = (rng % 15) - 7
        val = base + slope * i + noise
        out.append(max(0, min(100, int(val))))
    return out


def get_interest_series(query: str, n: int = 12) -> Tuple[List[int], str]:
    """
    Return (weekly_interest_0_100, source).

    source == "google_trends" when live data was fetched, else "sample_data".
    """
    try:
        from pytrends.request import TrendReq  # optional dependency

        pytrends = TrendReq(hl="en-US", tz=0)
        pytrends.build_payload([query], timeframe="today 3-m")
        df = pytrends.interest_over_time()
        if df is not None and not df.empty and query in df:
            series = [int(x) for x in df[query].tolist()][-n:]
            if series:
                return series, "google_trends"
    except Exception:
        # network/429/not installed -> fall back
        pass
    return _sample_series(query, n), "sample_data"
