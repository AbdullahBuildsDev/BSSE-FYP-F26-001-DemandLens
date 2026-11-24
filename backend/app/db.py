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
import ssl
from datetime import datetime, timezone
from typing import List, Optional

from sqlalchemy import (
    Column, Integer, MetaData, String, Table, Text,
    create_engine, desc, func, insert, select,
)
from sqlalchemy.engine import Engine, make_url

# Supabase / managed Postgres require TLS. Its pooler cert chains to the
# "Supabase Root 2021 CA" (not a public root), so we trust that CA explicitly.
# Verification and hostname checking stay ON — this is encrypted AND verified.
_CA_FILE = os.path.join(os.path.dirname(__file__), "supabase_ca.pem")
if os.path.exists(_CA_FILE):
    _SSL_CTX = ssl.create_default_context(cafile=_CA_FILE)
else:  # no bundled CA (e.g. local SQLite dev) -> system CAs
    _SSL_CTX = ssl.create_default_context()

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


def _resolve_url():
    """Resolve the DB URL from env (Postgres in prod) or a local SQLite file.

    Password handling is robust:
      * If DB_PASSWORD is set, it is injected into the URL and SQLAlchemy
        percent-encodes it for us (so symbols like @ : / never break parsing).
      * A literal ``[YOUR-DATABASE-PASSWORD]`` placeholder (as pasted from the
        Supabase dashboard) is stripped first.
    """
    raw = os.environ.get("DATABASE_URL", "").strip()
    if not raw:
        path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "demandlens.db"))
        return make_url(f"sqlite:///{path}")

    # Normalise to a SQLAlchemy driver URL (Supabase/Heroku give postgres://...).
    if raw.startswith("postgres://"):
        raw = "postgresql+pg8000://" + raw[len("postgres://"):]
    elif raw.startswith("postgresql://"):
        raw = "postgresql+pg8000://" + raw[len("postgresql://"):]

    # Drop the dashboard placeholder so the URL parses even if left in.
    raw = raw.replace(":[YOUR-DATABASE-PASSWORD]", "").replace("[YOUR-DATABASE-PASSWORD]", "")

    url = make_url(raw)
    pw = os.environ.get("DB_PASSWORD", "").strip()
    if pw:
        url = url.set(password=pw)   # SQLAlchemy encodes special chars safely
    return url


def _get_engine() -> Engine:
    global _engine
    if _engine is None:
        url = _resolve_url()
        kwargs = dict(pool_pre_ping=True, future=True)
        if url.get_backend_name() == "postgresql":
            # TLS for Supabase + recycle pooled conns before the server drops them.
            kwargs["connect_args"] = {"ssl_context": _SSL_CTX}
            kwargs["pool_recycle"] = 1800
        _engine = create_engine(url, **kwargs)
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


def cached_insight(query: str) -> Optional[dict]:
    """Return a previously-generated Gemini ai_insight for this query, if any.

    Free-tier Gemini has a limited daily/per-minute quota. Since every analysis
    is persisted with its ai_insight, we can reuse a prior one for the same query
    instead of spending quota again — so repeat searches always show the card.
    """
    try:
        q = (query or "").strip().lower()
        if not q:
            return None
        with _get_engine().connect() as conn:
            rows = conn.execute(
                select(analyses.c.result_json)
                .where(func.lower(analyses.c.query) == q)
                .order_by(desc(analyses.c.id))
                .limit(5)
            ).scalars().all()
        for rj in rows:
            try:
                ins = json.loads(rj).get("ai_insight")
            except Exception:
                continue
            # Only reuse a genuine Gemini insight (to save quota). Deterministic
            # fallbacks are cheap to regenerate and must not block a later upgrade.
            if ins and str(ins.get("model", "")).lower().startswith("gemini"):
                return ins
    except Exception:
        return None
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
