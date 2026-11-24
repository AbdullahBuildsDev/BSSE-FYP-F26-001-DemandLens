"""
AI Analyst layer (optional) — turns the real demand signals into a sharp,
seller-facing recommendation using the Google Gemini API (free tier).

It is strictly additive: if GEMINI_API_KEY is not set, or the call fails, we
return None and the rest of the analysis is unaffected (no fabricated text).
Uses the REST API directly (no SDK dependency).
"""
import json
import os
import ssl
import urllib.parse
import urllib.request
from typing import Optional

try:
    import certifi
    _SSL_CTX = ssl.create_default_context(cafile=certifi.where())
except Exception:
    _SSL_CTX = ssl.create_default_context()

# Free-tier friendly default (Flash-Lite ~500 req/day). Override with GEMINI_MODEL.
_MODEL = os.environ.get("GEMINI_MODEL", "gemini-flash-lite-latest")
_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent"

_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
           "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def _best_month(seasonality) -> str:
    if not seasonality:
        return "n/a"
    try:
        return _MONTHS[seasonality.index(max(seasonality))]
    except Exception:
        return "n/a"


def _build_prompt(r: dict) -> str:
    return (
        "You are a sharp e-commerce demand analyst advising online sellers "
        "(Shopify / eBay / Amazon). Using ONLY the real signal below (based on "
        "Wikipedia public-interest pageviews), give a practical read.\n\n"
        f'Product / niche: "{r.get("query")}"\n'
        f'Matched topic: {r.get("matched_topic")}\n'
        f'Demand score: {r.get("demand_score")}/100\n'
        f'Verdict: {r.get("verdict")}\n'
        f'Lifecycle stage: {r.get("lifecycle_stage")}\n'
        f'Year-over-year interest: {r.get("growth_rate_pct")}%\n'
        f'Recent trend: {r.get("trend_direction")}\n'
        f'Peak-interest month: {_best_month(r.get("seasonality"))}\n'
        f'Confidence: {r.get("confidence")}\n\n'
        "Return ONLY a JSON object with these keys:\n"
        '  "headline": a punchy <=14-word summary of the opportunity,\n'
        '  "recommendation": 2-3 concrete sentences for a seller deciding whether/how to sell this,\n'
        '  "buyer": who buys this, one line,\n'
        '  "angle": the best marketing/positioning angle, one line,\n'
        '  "risks": array of 2-3 short, specific risks,\n'
        '  "best_time": best time/season to push it, one line.\n'
        "Be specific and practical. Do not invent exact statistics beyond what is given."
    )


def generate_insight(r: dict) -> Optional[dict]:
    """Return a dict of AI insights, or None if unavailable (never raises)."""
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        return None

    body = {
        "contents": [{"parts": [{"text": _build_prompt(r)}]}],
        "generationConfig": {"temperature": 0.45, "responseMimeType": "application/json"},
    }
    url = _ENDPOINT.format(m=_MODEL) + "?key=" + urllib.parse.quote(key)
    try:
        req = urllib.request.Request(
            url, data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=18, context=_SSL_CTX) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        obj = json.loads(text)
        return {
            "headline": str(obj.get("headline", "")).strip()[:200],
            "recommendation": str(obj.get("recommendation", "")).strip()[:700],
            "buyer": str(obj.get("buyer", "")).strip()[:220],
            "angle": str(obj.get("angle", "")).strip()[:220],
            "risks": [str(x).strip()[:160] for x in (obj.get("risks") or []) if str(x).strip()][:4],
            "best_time": str(obj.get("best_time", "")).strip()[:180],
            "model": _MODEL,
        }
    except Exception as exc:  # never let the AI layer break the analysis
        print(f"[ai] gemini insight unavailable: {exc}")
        return None
