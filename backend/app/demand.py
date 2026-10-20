"""
Module 1 — Demand Radar (verdict layer).

Combines the scored signals into a single verdict + reasoning and attaches
clickable evidence links (the "evidence layer" every DemandLens verdict carries).
The reasoning string is a rule-based placeholder for the generative-LLM verdict.
"""
import urllib.parse

from . import scoring
from .models import DemandResult, EvidenceLink, SignalBar
from .signals import get_interest_series


def _verdict(score: int, stage: str) -> str:
    if score >= 65 and stage in ("Emerging", "Growing"):
        return "GO"
    if stage in ("Declining", "Saturated") and score < 55:
        return "AVOID"
    return "WATCH"


def _evidence(query: str):
    q = urllib.parse.quote(query)
    return [
        EvidenceLink(source="Google Trends", label=f'Search trend for "{query}"',
                     url=f"https://trends.google.com/trends/explore?q={q}"),
        EvidenceLink(source="Meta Ad Library", label="Who is advertising this",
                     url=f"https://www.facebook.com/ads/library/?q={q}&ad_type=all"),
        EvidenceLink(source="Reddit", label="What buyers are saying",
                     url=f"https://www.reddit.com/search/?q={q}"),
        EvidenceLink(source="Amazon", label="Best sellers & demand",
                     url=f"https://www.amazon.com/s?k={q}"),
    ]


def analyze_demand(query: str) -> DemandResult:
    query = query.strip()
    series, source = get_interest_series(query)

    score = scoring.demand_score(series)
    # Module 2 — Lifecycle Classifier: use the trained ML model when available,
    # otherwise fall back to the rule-based stage.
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

    # Sub-signals behind the score (all derived from the search-interest series).
    level = scoring.recent_level(series)
    momentum = max(0.0, min(100.0, 50 + scoring.trend_slope(series) * 8))
    stability = max(0.0, min(100.0, 100 - (max(series) - min(series))))
    breakdown = [
        SignalBar(name="Search demand", value=int(round(level))),
        SignalBar(name="Momentum", value=int(round(momentum))),
        SignalBar(name="Stability", value=int(round(stability))),
    ]

    confidence = "high" if source == "google_trends" else "low"
    sign = "+" if growth >= 0 else ""
    reasoning = (
        f'"{query}" shows a {direction.lower()} search trend '
        f"({sign}{growth}% across the window) and sits in the "
        f"{stage.lower()} stage. Demand score {score}/100 → {verdict}."
    )

    return DemandResult(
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
        data_source=source,
    )
