"""
Feature extraction for the Lifecycle Classifier.

Turns a 12-point interest series into a fixed feature vector capturing the shape
of the curve (level, trend, acceleration, where the peak sits, volatility).
"""
import numpy as np

FEATURE_NAMES = [
    "recent_level", "early_level", "mean_level",
    "slope", "slope_recent", "growth_rate",
    "volatility", "range", "argmax_pos", "curvature", "level_ratio",
]


def _slope(s):
    x = np.arange(len(s))
    return float(np.polyfit(x, s, 1)[0]) if len(s) > 1 else 0.0


def extract(series):
    """Return a 1-D feature vector for one 12-point series."""
    s = np.asarray(series, dtype=float)
    n = len(s)
    k = max(1, n // 3)
    recent = s[-k:].mean()
    early = s[:k].mean()
    mean_level = s.mean()
    slope = _slope(s)
    slope_recent = _slope(s[-max(2, n // 2):])
    growth = (recent - early) / early * 100 if early > 0 else (100.0 if recent > 0 else 0.0)
    volatility = float(s.std())
    rng = float(s.max() - s.min())
    argmax_pos = float(np.argmax(s)) / (n - 1)
    curvature = float(np.mean(np.diff(s, 2))) if n > 2 else 0.0
    level_ratio = recent / early if early > 0 else 2.0
    return np.array([
        recent, early, mean_level, slope, slope_recent, growth,
        volatility, rng, argmax_pos, curvature, level_ratio,
    ], dtype=float)


def extract_many(X):
    return np.array([extract(s) for s in X])
