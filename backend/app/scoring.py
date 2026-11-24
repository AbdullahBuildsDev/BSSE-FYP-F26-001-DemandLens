"""
Demand scoring — the data-analytics core.

Techniques used (kept dependency-free on purpose for the FYP demo):
  - recent interest level (moving average of the last third)
  - trend slope via least-squares linear regression
  - growth rate (% change, first third vs last third)
  - consistency (inverse of volatility / range)
  - weighted combination -> single 0-100 demand score
  - rule-based lifecycle-stage classification
"""
from typing import List


def trend_slope(series: List[int]) -> float:
    """Least-squares slope of the series (interest units per step)."""
    n = len(series)
    if n < 2:
        return 0.0
    xs = list(range(n))
    mx = sum(xs) / n
    my = sum(series) / n
    num = sum((x - mx) * (y - my) for x, y in zip(xs, series))
    den = sum((x - mx) ** 2 for x in xs)
    return num / den if den else 0.0


def growth_rate(series: List[int]) -> float:
    """% change between the first third and the last third of the window."""
    k = max(1, len(series) // 3)
    first = sum(series[:k]) / k
    last = sum(series[-k:]) / k
    if first == 0:
        return 100.0 if last > 0 else 0.0
    return round((last - first) / first * 100, 1)


def recent_level(series: List[int]) -> float:
    """Moving average of the most recent third (current demand level)."""
    k = max(1, len(series) // 3)
    return sum(series[-k:]) / k


def demand_score(series: List[int]) -> int:
    """Weighted 0-100 demand score: level (0.55) + trend (0.30) + consistency (0.15)."""
    level = recent_level(series)
    slope_component = max(0.0, min(100.0, 50 + trend_slope(series) * 8))
    consistency = max(0.0, min(100.0, 100 - (max(series) - min(series))))
    score = 0.55 * level + 0.30 * slope_component + 0.15 * consistency
    return int(max(0, min(100, round(score))))


def trend_direction(series: List[int]) -> str:
    s = trend_slope(series)
    if s > 1:
        return "Rising"
    if s < -1:
        return "Falling"
    return "Stable"


def lifecycle_stage(series: List[int]) -> str:
    """Rule-based placeholder (short-series). Prefer classify_lifecycle()."""
    slope = trend_slope(series)
    level = recent_level(series)
    if slope > 2 and level < 55:
        return "Emerging"
    if slope > 1:
        return "Growing"
    if abs(slope) <= 1 and level >= 60:
        return "Peaking"
    if slope < -1.5:
        return "Declining"
    if level >= 55:
        return "Saturated"
    return "Flat / niche"


def index_yoy_pct(monthly_index: List[int]) -> float:
    """Year-over-year change on the log-scaled INDEX (robust to Wikipedia's
    platform-wide traffic drift, which skews raw view counts): recent 3-month
    average vs the 3-month average one year earlier, as a percentage.
    """
    n = len(monthly_index)
    if n < 6:
        return 0.0
    recent = sum(monthly_index[-3:]) / 3
    prior = sum(monthly_index[-15:-12]) / 3 if n >= 15 else sum(monthly_index[:3]) / 3
    if prior <= 0:
        return 100.0 if recent > 0 else 0.0
    return round((recent - prior) / prior * 100, 1)


# Back-compat alias (older callers).
def yoy_growth_pct(monthly_views: List[int]) -> float:
    n = len(monthly_views)
    if n >= 24:
        last, prev = sum(monthly_views[-12:]), sum(monthly_views[-24:-12])
    elif n >= 4:
        h = n // 2
        last, prev = sum(monthly_views[-h:]), sum(monthly_views[:h])
    else:
        return 0.0
    if prev <= 0:
        return 100.0 if last > 0 else 0.0
    return round((last - prev) / prev * 100, 1)


def classify_lifecycle(monthly_index: List[int], yoy: float) -> str:
    """Real lifecycle stage from a ~24-month monthly index + index-based YoY%.

    Returns one of: Emerging, Growing, Peaking, Declining, Saturated.
    `yoy` should come from index_yoy_pct() (drift-robust).
    """
    n = len(monthly_index)
    if n == 0:
        return "Saturated"
    recent = sum(monthly_index[-3:]) / min(3, n)
    peak = max(monthly_index)
    peak_i = monthly_index.index(peak)
    window = monthly_index[-12:] if n >= 12 else monthly_index
    slope = trend_slope(window)

    # Declining: sustained downtrend (not when YoY is clearly positive).
    if yoy <= -6 or (slope <= -0.5 and yoy <= 0):
        return "Declining"
    # Emerging: still-low interest but climbing fast.
    if recent < 45 and yoy > 12:
        return "Emerging"
    # Growing: meaningful sustained uptrend.
    if yoy >= 5 and slope >= 0.0:
        return "Growing"
    # Peaking: at/near its all-time high right now, momentum flattening.
    if peak > 0 and recent >= 0.9 * peak and peak_i >= n - 5 and -3 <= yoy <= 6:
        return "Peaking"
    # Otherwise an established, roughly flat product.
    return "Saturated"


def confidence_level(avg_monthly_views: int, months: int) -> str:
    """Confidence in the read, from data volume + history length."""
    if avg_monthly_views >= 40_000 and months >= 18:
        return "high"
    if avg_monthly_views < 2_500 or months < 6:
        return "low"
    return "medium"
