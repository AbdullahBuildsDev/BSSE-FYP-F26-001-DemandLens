"""
Module 1 — Demand Radar (verdict layer).

Combines the real search-interest signal (Wikipedia pageviews) into a single
verdict + reasoning and attaches clickable evidence links (the "evidence layer"
every DemandLens verdict carries). When there is no real signal we return an
honest "insufficient_data" result — we never invent a score.
"""
import urllib.parse

from . import db, scoring
from .models import DemandResult, EvidenceLink, SignalBar
from .signals import get_interest_series


def _verdict(score: int, stage: str) -> str:
    if score >= 65 and stage in ("Emerging", "Growing"):
        return "GO"
    if stage in ("Declining", "Saturated") and score < 55:
        return "AVOID"
    return "WATCH"


def _evidence(query: str):
    """'Check it yourself' links. Market-correct where it matters (Meta=US)."""
    q = urllib.parse.quote(query)
    return [
        EvidenceLink(
            source="Google Trends",
            label=f'Search trend for "{query}"',
            url=f"https://trends.google.com/trends/explore?q={q}",
        ),
        EvidenceLink(
            source="Meta Ad Library",
            label="Who is advertising this",
            url=(
                "https://www.facebook.com/ads/library/?active_status=active"
                f"&ad_type=all&country=US&media_type=all&q={q}&search_type=keyword_unordered"
            ),
        ),
        EvidenceLink(
            source="Reddit",
            label="What buyers are saying",
            url=f"https://www.reddit.com/search/?q={q}",
        ),
        EvidenceLink(
            source="Amazon",
            label="Best sellers & demand",
            url=f"https://www.amazon.com/s?k={q}",
        ),
    ]


def _insufficient(query: str, meta: dict) -> DemandResult:
    """Honest no-signal response — no faked numbers."""
    reason = meta.get("reason", "no_signal")
    if reason == "no_article":
        msg = (
            "No public demand signal found for this exact term. Try a broader "
            "keyword (e.g. the product category) instead of a full model name."
        )
    else:
        msg = (
            "Not enough public interest data to score this reliably. Try a "
            "broader keyword, or check the evidence links below manually."
        )
    return DemandResult(
        status="insufficient_data",
        query=query,
        message=msg,
        confidence="none",
        evidence=_evidence(query),
        data_source="insufficient_data",
    )


def analyze_demand(query: str) -> DemandResult:
    query = query.strip()
    series, source, meta = get_interest_series(query)

    # No real signal -> honest result, never a sample number.
    if series is None:
        result = _insufficient(query, meta)
        db.save_analysis(result.model_dump())
        return result

    score = scoring.demand_score(series)

    # Module 2 — Lifecycle Classifier: trained ML model when available,
    # otherwise the rule-based stage. Both run on the real series.
    stage = scoring.lifecycle_stage(series)
    try:
        from ml.predict import predict_stage
        ml = predict_stage(series)
        if ml:
            stage = ml["stage"]
    except Exception:
        pass

    direction = scoring.trend_direction(series)
    growth = scoring.growth_rate(series)
    verdict = _verdict(score, stage)

    # Sub-signals behind the score (all derived from the real series).
    level = scoring.recent_level(series)
    momentum = max(0.0, min(100.0, 50 + scoring.trend_slope(series) * 8))
    stability = max(0.0, min(100.0, 100 - (max(series) - min(series))))
    breakdown = [
        SignalBar(name="Public interest", value=int(round(level))),
        SignalBar(name="Momentum", value=int(round(momentum))),
        SignalBar(name="Stability", value=int(round(stability))),
    ]

    # Single real source today (Wikipedia). High confidence is reserved for when
    # eBay / Meta Ad Library corroboration is added.
    confidence = "medium"
    article = meta.get("article", query)
    sign = "+" if growth >= 0 else ""
    reasoning = (
        f'"{query}" shows a {direction.lower()} interest trend '
        f"({sign}{growth}% across the window) and sits in the "
        f"{stage.lower()} stage. Demand score {score}/100 → {verdict}. "
        f'(signal: Wikipedia pageviews for "{article}")'
    )

    result = DemandResult(
        status="ok",
        query=query,
        demand_score=score,
        verdict=verdict,
        lifecycle_stage=stage,
        trend_direction=direction,
        growth_rate_pct=growth,
        interest_series=series,
        signal_breakdown=breakdown,
        reasoning=reasoning,
        confidence=confidence,
        evidence=_evidence(query),
        data_source="wikipedia_interest",
        matched_topic=article,
    )
    db.save_analysis(result.model_dump())
    return result
