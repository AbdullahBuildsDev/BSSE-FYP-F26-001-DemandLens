"""
Offline unit tests for DemandLens Module 1 (no network needed).

Covers the scoring math, the pageviews->index mapping, the database layer,
and the demand verdict logic including the honest "insufficient_data" path.
Run from backend/:  pytest -q
"""
import app.demand as demand
from app import db, scoring, signals


# --------------------------- scoring core --------------------------- #
def test_demand_score_bounds():
    assert 0 <= scoring.demand_score([0] * 12) <= 100
    assert 0 <= scoring.demand_score([100] * 12) <= 100


def test_growth_and_direction_rising():
    rising = [10, 15, 20, 30, 40, 55, 60, 70, 80, 88, 92, 98]
    assert scoring.growth_rate(rising) > 0
    assert scoring.trend_direction(rising) == "Rising"


def test_direction_falling():
    falling = [98, 92, 88, 80, 70, 60, 55, 40, 30, 20, 15, 10]
    assert scoring.trend_direction(falling) == "Falling"


# ----------------------- pageviews -> index ------------------------- #
def test_to_index_zero_and_bounds():
    idx = signals._to_index([0, 10, 1000, 100_000, 10_000_000])
    assert idx[0] == 0
    assert all(0 <= v <= 100 for v in idx)
    # monotonic non-decreasing for non-decreasing views
    assert idx == sorted(idx)


def test_weekly_buckets_counts():
    daily = [("2026010" + str(d), 5) for d in range(1, 8)]  # 7 days x 5 views
    buckets = signals._weekly_buckets(daily, weeks=12)
    assert buckets[0] == 35
    assert sum(buckets) == 35


# ------------------------------- db --------------------------------- #
def test_db_roundtrip(tmp_path, monkeypatch):
    # Point the DB at a throwaway SQLite file (same code path as Postgres in prod).
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'test.db'}")
    db.reset_engine()
    db.init_db()
    try:
        rid = db.save_analysis(
            {"query": "test widget", "status": "ok", "verdict": "GO",
             "demand_score": 80, "data_source": "wikipedia_interest"}
        )
        assert rid is not None
        rows = db.recent_analyses(5)
        assert rows and rows[0]["query"] == "test widget"
        assert db.stats()["total_analyses"] == 1
    finally:
        db.reset_engine()


# ---------------------- demand verdict layer ------------------------ #
def test_analyze_ok_path(monkeypatch):
    rising = [10, 20, 30, 45, 55, 62, 70, 76, 82, 88, 92, 97]
    monkeypatch.setattr(
        demand, "get_interest_series",
        lambda q, n=12: (rising, "wikipedia_pageviews", {"article": "Test"}),
    )
    monkeypatch.setattr(demand.db, "save_analysis", lambda r: 1)
    res = demand.analyze_demand("test product")
    assert res.status == "ok"
    assert res.demand_score is not None
    assert res.data_source == "wikipedia_interest"
    assert res.matched_topic == "Test"
    assert res.verdict in ("GO", "WATCH", "AVOID")


def test_analyze_insufficient_path(monkeypatch):
    monkeypatch.setattr(
        demand, "get_interest_series",
        lambda q, n=12: (None, "insufficient_data", {"reason": "no_article"}),
    )
    monkeypatch.setattr(demand.db, "save_analysis", lambda r: 1)
    res = demand.analyze_demand("zxqw nonsense sku 99")
    assert res.status == "insufficient_data"
    assert res.demand_score is None          # never a fake number
    assert res.verdict is None
    assert res.confidence == "none"
    assert res.message and len(res.evidence) == 4
