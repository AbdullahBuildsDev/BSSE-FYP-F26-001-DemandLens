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
    interest_series: List[int] = []          # weekly 0-100 popularity index (real)
    signal_breakdown: List[SignalBar] = []   # sub-signals behind the score
    reasoning: Optional[str] = None

    confidence: str            # high / medium / low / none
    evidence: List[EvidenceLink] = []
    data_source: str           # wikipedia_interest / insufficient_data
    matched_topic: Optional[str] = None   # resolved Wikipedia article title
