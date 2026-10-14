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
    """Rule-based placeholder for Module 2 (to be replaced by a supervised ML model)."""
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
