"""
Database layer (SQLAlchemy Core) — production-ready.

- In production (Railway) a managed **PostgreSQL** `DATABASE_URL` is provided as an
  environment variable; the app uses it automatically.
- Locally, with no `DATABASE_URL`, it falls back to a zero-config **SQLite** file.

Same code, same table, both engines. Every demand analysis is persisted and can be
read back as history + stats (proves real database integration).
"""
import json
import os
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    Column, Integer, MetaData, String, Table, Text,
    create_engine, desc, func, insert, select,
)
from sqlalchemy.engine import Engine, make_url

_metadata = MetaData()

analyses = Table(
    "analyses",
    _metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("service", String(32), nullable=False, default="demand"),
    Column("query", Text, nullable=False),
    Column("status", String(32), nullable=False),
    Column("verdict", String(16), nullable=True),
    Column("demand_score", Integer, nullable=True),
    Column("data_source", String(64), nullable=True),
    Column("result_json", Text, nullable=False),
    Column("created_at", String(40), nullable=False),
)

_engine: Optional[Engine] = None


def _database_url() -> str:
    """Resolve the DB URL from env (Postgres in prod) or a local SQLite file."""
    url = os.environ.get("DATABASE_URL", "").strip()
    if url:
        # Railway/Heroku give "postgres://..."; normalise to a SQLAlchemy driver URL.
        if url.startswith("postgres://"):
            url = "postgresql+pg8000://" + url[len("postgres://"):]
        elif url.startswith("postgresql://"):
            url = "postgresql+pg8000://" + url[len("postgresql://"):]
        return url
    path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "demandlens.db"))
    return f"sqlite:///{path}"


def _get_engine() -> Engine:
    global _engine
    if _engine is None:
        _engine = create_engine(_database_url(), pool_pre_ping=True, future=True)
    return _engine


def reset_engine() -> None:
    """Drop the cached engine (used by tests to switch databases)."""
    global _engine
    if _engine is not None:
        _engine.dispose()
    _engine = None


def init_db() -> None:
    """Create tables if they don't exist (called on startup)."""
    _metadata.create_all(_get_engine())


def save_analysis(result: dict) -> Optional[int]:
    """Persist one analysis; returns the new row id (or None on failure)."""
    try:
        with _get_engine().begin() as conn:
            res = conn.execute(
                insert(analyses).values(
                    service="demand",
                    query=result.get("query", ""),
                    status=result.get("status", "ok"),
                    verdict=result.get("verdict"),
                    demand_score=result.get("demand_score"),
                    data_source=result.get("data_source"),
                    result_json=json.dumps(result),
                    created_at=datetime.now(timezone.utc).isoformat(timespec="seconds"),
                )
            )
            pk = res.inserted_primary_key
            return int(pk[0]) if pk else None
    except Exception:
        return None


def recent_analyses(limit: int = 10) -> List[dict]:
    """Most recent analyses (newest first) for the history view."""
    try:
        cols = [analyses.c.id, analyses.c.query, analyses.c.status,
                analyses.c.verdict, analyses.c.demand_score,
                analyses.c.data_source, analyses.c.created_at]
        with _get_engine().connect() as conn:
            rows = conn.execute(
                select(*cols).order_by(desc(analyses.c.id)).limit(limit)
            ).mappings().all()
            return [dict(r) for r in rows]
    except Exception:
        return []


def stats() -> dict:
    """Simple aggregate stats over stored analyses."""
    try:
        with _get_engine().connect() as conn:
            total = conn.execute(select(func.count()).select_from(analyses)).scalar() or 0
            scored = conn.execute(
                select(func.count()).select_from(analyses).where(analyses.c.status == "ok")
            ).scalar() or 0
            avg = conn.execute(
                select(func.avg(analyses.c.demand_score)).where(
                    analyses.c.demand_score.is_not(None)
                )
            ).scalar()
            return {
                "total_analyses": int(total),
                "scored": int(scored),
                "insufficient": int(total) - int(scored),
                "avg_demand_score": round(float(avg), 1) if avg is not None else None,
            }
    except Exception:
        return {"total_analyses": 0, "scored": 0, "insufficient": 0, "avg_demand_score": None}
