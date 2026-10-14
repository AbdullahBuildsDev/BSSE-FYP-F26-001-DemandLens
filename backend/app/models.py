"""API response models for DemandLens."""
from typing import List
from pydantic import BaseModel


class EvidenceLink(BaseModel):
    source: str
    label: str
    url: str


class SignalBar(BaseModel):
    name: str
    value: int                 # 0-100


class DemandResult(BaseModel):
    query: str
    demand_score: int          # 0-100
    verdict: str               # GO / WATCH / AVOID
    lifecycle_stage: str       # Emerging / Growing / Peaking / Declining / Saturated
    trend_direction: str       # Rising / Stable / Falling
    growth_rate_pct: float
    interest_series: List[int] # weekly search-interest points (0-100)
    signal_breakdown: List[SignalBar]  # sub-signals behind the score
    reasoning: str
    confidence: str            # high / medium / low
    evidence: List[EvidenceLink]
    data_source: str           # google_trends / sample_data
