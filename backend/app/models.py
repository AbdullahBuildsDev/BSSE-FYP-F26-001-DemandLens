"""API response models for DemandLens."""
from typing import List, Optional
from pydantic import BaseModel


class EvidenceLink(BaseModel):
    source: str
    label: str
    url: str


class SignalBar(BaseModel):
    name: str
    value: int                 # 0-100


class AiInsight(BaseModel):
    headline: str = ""
    recommendation: str = ""
    buyer: str = ""
    angle: str = ""
    risks: List[str] = []
    best_time: str = ""
    model: Optional[str] = None


class DemandResult(BaseModel):
    status: str                # "ok" | "insufficient_data"
    query: str
    message: Optional[str] = None            # set when status == insufficient_data

    # Scores — only present when status == "ok" (never faked).
    demand_score: Optional[int] = None       # 0-100
    verdict: Optional[str] = None            # GO / WATCH / AVOID
    lifecycle_stage: Optional[str] = None    # Emerging / Growing / Peaking / Declining / Saturated
    trend_direction: Optional[str] = None    # Rising / Stable / Falling
    growth_rate_pct: Optional[float] = None
    interest_series: List[int] = []          # monthly 0-100 popularity index (real, ~24 mo)
    month_labels: List[str] = []             # labels for interest_series, e.g. "Jan '25"
    yoy_this: List[int] = []                 # last 12 months index (year-over-year chart)
    yoy_last: List[int] = []                 # previous 12 months index (aligned)
    seasonality: List[int] = []              # avg index per calendar month (Jan..Dec)
    yoy_growth_pct: Optional[float] = None   # last-12 vs prev-12 months growth
    signal_breakdown: List[SignalBar] = []   # sub-signals behind the score
    reasoning: Optional[str] = None

    confidence: str            # high / medium / low / none
    evidence: List[EvidenceLink] = []
    data_source: str           # wikipedia_interest / insufficient_data
    matched_topic: Optional[str] = None   # resolved Wikipedia article title
    ai_insight: Optional[AiInsight] = None  # Gemini analyst layer (optional)
