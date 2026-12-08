"""
Module 1 — Demand Radar (verdict layer).

Combines the real search-interest signal (Wikipedia pageviews) into a single
verdict + reasoning and attaches clickable evidence links (the "evidence layer"
every DemandLens verdict carries). When there is no real signal we return an
honest "insufficient_data" result — we never invent a score.
"""
import urllib.parse

from . import ai, db, scoring
from .models import AiInsight, DemandResult, EvidenceLink, SignalBar
from .signals import get_demand_signal, get_related_terms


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
    signal, source, meta = get_demand_signal(query)

    related = get_related_terms(query)

    # No real signal -> honest result, never a sample number.
    if signal is None:
        result = _insufficient(query, meta)
        result.related_terms = related
        db.save_analysis(result.model_dump())
        return result

    monthly_idx = signal["monthly_index"]
    monthly_views = signal["monthly_views"]

    score = scoring.demand_score(monthly_idx)
    yoy = scoring.index_yoy_pct(monthly_idx)             # drift-robust YoY on the index
    stage = scoring.classify_lifecycle(monthly_idx, yoy)  # real lifecycle from 24-mo trend
    direction = scoring.trend_direction(monthly_idx)
    verdict = _verdict(score, stage)

    # Sub-signals behind the score (all derived from the real 24-month series).
    level = scoring.recent_level(monthly_idx)
    momentum = max(0.0, min(100.0, 50 + yoy))            # YoY-based momentum
    rng = (max(monthly_idx) - min(monthly_idx)) if monthly_idx else 0
    consistency = max(0.0, min(100.0, 100 - rng))
    breakdown = [
        SignalBar(name="Interest level", value=int(round(level))),
        SignalBar(name="12-mo momentum", value=int(round(momentum))),
        SignalBar(name="Consistency", value=int(round(consistency))),
    ]

    # Confidence now reflects real data volume + history length (not hardcoded).
    confidence = scoring.confidence_level(signal["avg_monthly_views"], signal["months"])
    article = signal["article"]
    sign = "+" if yoy >= 0 else ""
    reasoning = (
        f'"{query}" maps to Wikipedia "{article}". Over ~24 months its public '
        f"interest is {direction.lower()} ({sign}{yoy}% year-over-year), placing "
        f"it in the {stage.lower()} stage. Demand score {score}/100 → {verdict}."
    )

    result = DemandResult(
        status="ok",
        query=query,
        demand_score=score,
        verdict=verdict,
        lifecycle_stage=stage,
        trend_direction=direction,
        growth_rate_pct=yoy,
        interest_series=monthly_idx,
        month_labels=signal["month_labels"],
        yoy_this=signal["yoy_this"],
        yoy_last=signal["yoy_last"],
        seasonality=signal["seasonality"],
        yoy_growth_pct=yoy,
        signal_breakdown=breakdown,
        reasoning=reasoning,
        confidence=confidence,
        evidence=_evidence(query),
        related_terms=related,
        data_source="wikipedia_interest",
        matched_topic=article,
    )

    # AI Analyst card — always present, never fabricated, never blocks.
    #   1. Reuse a cached Gemini insight for this query (saves free-tier quota).
    #   2. Else try a fresh Gemini call (richer, natural-language read).
    #   3. Else fall back to the deterministic analyst built from the real
    #      signals — so the card always shows and is always grounded.
    try:
        dump = result.model_dump()
        insight = db.cached_insight(query) or ai.generate_insight(dump)
        if not insight:
            insight = ai.deterministic_insight(dump)
        result.ai_insight = AiInsight(**insight)
    except Exception:
        pass

    db.save_analysis(result.model_dump())
    return result
