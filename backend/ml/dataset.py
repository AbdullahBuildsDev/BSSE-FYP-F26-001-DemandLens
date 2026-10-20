"""
Synthetic labelled dataset of product-lifecycle interest curves.

Each sample is a 12-point interest series (0-100) labelled with one of five
lifecycle stages. Real longitudinal demand data is scarce and slow to collect,
so we generate realistic labelled curves to train and backtest the classifier;
the same feature pipeline then runs on real Wikipedia/Trends series in production.
"""
import numpy as np

STAGES = ["Emerging", "Growing", "Peaking", "Declining", "Saturated"]
N_POINTS = 12


def _clip(a):
    return np.clip(a, 0, 100)


# Generators deliberately OVERLAP at the boundaries (a strong Growing curve can look
# like Emerging/Peaking, a flat Peaking like Saturated, a mild Declining like Saturated)
# and carry real noise, so the classifier learns a realistic (not perfect) boundary.

def _emerging(rng):
    # low base, rising; can climb into mid territory (overlaps Growing)
    base = rng.uniform(3, 28)
    rise = rng.uniform(15, 50)
    x = np.linspace(0, 1, N_POINTS) ** rng.uniform(1.1, 2.2)  # accelerating
    noise = rng.normal(0, 6, N_POINTS)
    return _clip(base + rise * x + noise)


def _growing(rng):
    # moderate base, steady positive slope; may approach high levels (overlaps Peaking)
    base = rng.uniform(22, 50)
    rise = rng.uniform(12, 42)
    x = np.linspace(0, 1, N_POINTS) ** rng.uniform(0.9, 1.3)
    noise = rng.normal(0, 7, N_POINTS)
    return _clip(base + rise * x + noise)


def _peaking(rng):
    # rises then flattens near a high level; sometimes nearly flat (overlaps Saturated)
    peak = rng.uniform(62, 97)
    x = np.linspace(0, 1, N_POINTS)
    curve = peak * np.sin(x * (np.pi / 2) * rng.uniform(0.8, 1.0))
    noise = rng.normal(0, 7, N_POINTS)
    return _clip(curve + noise)


def _declining(rng):
    # starts mid-high, falls; mild declines overlap Saturated
    start = rng.uniform(52, 92)
    drop = rng.uniform(15, 55)
    x = np.linspace(0, 1, N_POINTS) ** rng.uniform(0.9, 1.4)
    noise = rng.normal(0, 7, N_POINTS)
    return _clip(start - drop * x + noise)


def _saturated(rng):
    # mature, fairly flat high level, slight drift either way (overlaps Peaking/Declining)
    level = rng.uniform(50, 88)
    x = np.linspace(0, 1, N_POINTS)
    drift = rng.uniform(-10, 8) * x
    noise = rng.normal(0, 6, N_POINTS)
    return _clip(level + drift + noise)


_GEN = {
    "Emerging": _emerging,
    "Growing": _growing,
    "Peaking": _peaking,
    "Declining": _declining,
    "Saturated": _saturated,
}


def make_dataset(n_per_class=400, seed=42):
    """Return (X, y): X is (N, 12) float array, y is list of stage labels."""
    rng = np.random.default_rng(seed)
    X, y = [], []
    for stage, gen in _GEN.items():
        for _ in range(n_per_class):
            X.append(gen(rng))
            y.append(stage)
    return np.array(X), np.array(y)


if __name__ == "__main__":
    X, y = make_dataset(3)
    for series, label in zip(X, y):
        print(f"{label:10s} {[int(v) for v in series]}")
