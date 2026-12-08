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


class AuditIssue(BaseModel):
    field: str                 # title / description / images / tags / seo / price / inventory
    severity: str              # high / medium / low
    message: str


class ProductAudit(BaseModel):
    handle: str
    title: str
    description: str = ""       # plain-text excerpt (for the AI listing rewrite)
    price: Optional[float] = None
    compare_at: Optional[float] = None
    inventory: Optional[int] = None
    images: int = 0
    listing_score: int = 0     # 0-100 listing quality
    recommendation: str        # Keep / Fix / Drop
    issues: List[AuditIssue] = []


class RewriteRequest(BaseModel):
    title: str = ""
    description: str = ""
    issues: List[str] = []     # issue messages to address


class ListingRewrite(BaseModel):
    status: str                # ok / error
    message: Optional[str] = None
    title: str = ""            # improved SEO title
    description: str = ""      # improved benefit-led description
    bullets: List[str] = []    # key selling-point bullets
    model: Optional[str] = None


class StoreAudit(BaseModel):
    status: str                # ok / error
    message: Optional[str] = None
    store_name: Optional[str] = None
    store_health: int = 0      # 0-100 overall
    total_products: int = 0
    counts: dict = {}          # {"Keep": n, "Fix": n, "Drop": n}
    avg_listing_score: int = 0
    issue_breakdown: List[SignalBar] = []   # name = issue field, value = how many products hit it
    price_stats: dict = {}     # {min, max, avg, missing}
    inventory_stats: dict = {} # {in_stock, out_of_stock, total_units}
    products: List[ProductAudit] = []


class TrendingItem(BaseModel):
    query: str                 # niche/product keyword (used to run Demand Research)
    topic: str                 # resolved Wikipedia article
    category: str = ""         # e.g. Fitness / Home / Tech (for filters + quadrant color)
    demand_score: int = 0      # 0-100
    growth_pct: float = 0.0    # YoY growth %
    opportunity: int = 0       # 0-100 composite (growth-weighted + demand)
    lifecycle_stage: str = ""  # Emerging / Growing / ...
    trend_direction: str = ""  # Rising / Stable / Falling
    sparkline: List[int] = []  # recent monthly 0-100 index (~12 points)
    why: str = ""              # one-line reason it's rising
    evidence: List[EvidenceLink] = []   # check-it-yourself links (Reddit, Amazon, Trends)


class TrendingResult(BaseModel):
    status: str                # ok / insufficient_data
    message: Optional[str] = None
    generated_at: Optional[str] = None   # ISO timestamp the list was built
    scanned: int = 0           # how many niches were scanned
    categories: List[str] = []           # distinct categories present (for UI filters)
    items: List[TrendingItem] = []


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
    related_terms: List[str] = []           # related niches (Google autocomplete, real)
    data_source: str           # wikipedia_interest / insufficient_data
    matched_topic: Optional[str] = None   # resolved Wikipedia article title
    ai_insight: Optional[AiInsight] = None  # Gemini analyst layer (optional)
