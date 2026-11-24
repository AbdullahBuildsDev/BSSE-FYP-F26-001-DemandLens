"""
Offline unit tests for DemandLens Module 1 (no network needed).

Covers the scoring math, the pageviews->index mapping, the lifecycle
classifier, the database layer, and the demand verdict logic including the
honest "insufficient_data" path.  Run from backend/:  pytest -q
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
def test_to_index_bounds():
    assert signals._to_index(0) == 0
    assert signals._to_index(10_000_000) == 100
    assert 0 <= signals._to_index(1000) <= 100
    assert signals._to_index(100) <= signals._to_index(100_000)


def test_to_index_share_bounds():
    assert signals._to_index_share(0) == 0
    assert 0 <= signals._to_index_share(1000) <= 100


# ----------------------- lifecycle classifier ----------------------- #
def test_lifecycle_variety():
    growing = list(range(30, 80, 2))          # steadily rising
    declining = list(range(80, 30, -2))       # steadily falling
    flat = [60] * 25                          # established / flat
    assert scoring.classify_lifecycle(growing, scoring.index_yoy_pct(growing)) in (
        "Growing", "Emerging", "Peaking")
    assert scoring.classify_lifecycle(declining, scoring.index_yoy_pct(declining)) == "Declining"
    assert scoring.classify_lifecycle(flat, scoring.index_yoy_pct(flat)) == "Saturated"


# ------------------------------- db --------------------------------- #
def test_db_roundtrip(tmp_path, monkeypatch):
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
def _fake_signal(index):
    return {
        "article": "Test",
        "monthly_views": [v * 100 for v in index],
        "monthly_index": index,
        "month_labels": [f"M{i}" for i in range(len(index))],
        "yoy_this": index[-12:],
        "yoy_last": index[-24:-12] if len(index) >= 24 else [],
        "seasonality": [50] * 12,
        "total_views": sum(v * 100 for v in index),
        "avg_monthly_views": 50_000,
        "months": len(index),
    }


def test_analyze_ok_path(monkeypatch):
    rising = list(range(40, 90, 2))           # 25 rising points
    monkeypatch.setattr(
        demand, "get_demand_signal",
        lambda q: (_fake_signal(rising), "wikipedia_pageviews", {"article": "Test"}),
    )
    monkeypatch.setattr(demand.db, "save_analysis", lambda r: 1)
    res = demand.analyze_demand("test product")
    assert res.status == "ok"
    assert res.demand_score is not None
    assert res.data_source == "wikipedia_interest"
    assert res.matched_topic == "Test"
    assert res.verdict in ("GO", "WATCH", "AVOID")
    assert len(res.interest_series) == len(rising)
    assert len(res.seasonality) == 12


def test_analyze_insufficient_path(monkeypatch):
    monkeypatch.setattr(
        demand, "get_demand_signal",
        lambda q: (None, "insufficient_data", {"reason": "no_article"}),
    )
    monkeypatch.setattr(demand.db, "save_analysis", lambda r: 1)
    res = demand.analyze_demand("zxqw nonsense sku 99")
    assert res.status == "insufficient_data"
    assert res.demand_score is None          # never a fake number
    assert res.verdict is None
    assert res.confidence == "none"
    assert res.message and len(res.evidence) == 4
