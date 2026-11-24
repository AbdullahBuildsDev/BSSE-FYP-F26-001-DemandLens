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
import time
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
# Network timeout (s) and attempt count — bumped so a slow/transient call still
# lands the AI card. Override with GEMINI_TIMEOUT / GEMINI_ATTEMPTS.
_TIMEOUT = int(os.environ.get("GEMINI_TIMEOUT", "30"))
_ATTEMPTS = max(1, int(os.environ.get("GEMINI_ATTEMPTS", "2")))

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


ANALYST_MODEL = "DemandLens Analyst"


def deterministic_insight(r: dict) -> dict:
    """Build a grounded analyst card from ONLY the real signals — no LLM, no API.

    Always available and reproducible: every line is derived from the measured
    demand numbers, so nothing is fabricated. Used as the baseline card; a Gemini
    insight (when the free quota allows) is layered on top as a richer upgrade.
    """
    query = str(r.get("query") or "this product").strip()
    score = r.get("demand_score")
    verdict = (r.get("verdict") or "WATCH").upper()
    stage = (r.get("lifecycle_stage") or "").strip()
    stage_l = stage.lower() or "its current"
    direction = (r.get("trend_direction") or "").strip().lower()
    confidence = (r.get("confidence") or "").strip().lower()
    yoy = r.get("growth_rate_pct")
    yoy = float(yoy) if isinstance(yoy, (int, float)) else 0.0
    sign = "+" if yoy >= 0 else ""
    best_month = _best_month(r.get("seasonality"))

    headline = {
        "GO": f"Demand for {query} is solid — a good window to move on it.",
        "WATCH": f"{query.capitalize()} shows moderate demand — worth a measured test.",
        "AVOID": f"Demand for {query} looks weak right now — enter only with a sharp edge.",
    }.get(verdict, f"{query.capitalize()} demand read, straight from the signals.")

    stage_advice = {
        "emerging": "Interest is still building — an early mover can win cheap attention before the niche crowds.",
        "growing": "Momentum is on your side; lean in while the trend is still rising.",
        "peaking": "Interest is near its high — act fast and watch closely for the turn.",
        "declining": "Interest is cooling — only enter with a differentiated angle or a better price.",
        "saturated": "Demand is flat and mature — win on price, bundle or a sharper niche, not on novelty.",
    }.get(stage.lower(), "Match your inventory and spend to the demand level the signals show.")

    conf_note = (
        " Signal volume is modest, so treat this as a directional read and confirm with a small test."
        if confidence == "low" else
        " Signal volume is healthy, so this read is fairly reliable."
    )
    score_txt = f"{score}/100" if score is not None else "n/a"
    recommendation = (
        f"{query.capitalize()} scores {score_txt} ({verdict}) and sits in the {stage_l} "
        f"stage, with a {sign}{round(yoy, 1)}% year-over-year move in public interest. "
        f"{stage_advice}{conf_note}"
    )

    if direction == "rising" or stage.lower() in ("emerging", "growing"):
        angle = "Lead with the rising-demand story and get in before the niche gets crowded."
    elif stage.lower() in ("declining", "saturated"):
        angle = "Differentiate hard — a specific sub-niche, a bundle or a clear price edge beats going broad."
    elif stage.lower() == "peaking":
        angle = "Capture the peak now and plan an exit before interest turns down."
    else:
        angle = "Compete on trust and offer quality — demand is steady rather than surging."

    best_time = (
        f"Interest tends to peak around {best_month} — line up inventory and ads ahead of it."
        if best_month != "n/a" else ""
    )

    risks = []
    if yoy < 0:
        risks.append(f"Year-over-year interest is down {abs(round(yoy, 1))}%.")
    if stage.lower() == "declining":
        risks.append("Lifecycle stage is declining — the window may be closing.")
    elif stage.lower() == "saturated":
        risks.append("Market looks saturated — standing out takes a real edge.")
    if confidence == "low":
        risks.append("Signal is based on limited data — validate with a small live test.")
    if isinstance(score, (int, float)) and score < 40:
        risks.append("Overall demand score is low.")
    if not risks:
        risks.append("Public-interest signals can lag fast-moving fad products — keep an eye on fresh data.")

    return {
        "headline": headline[:200],
        "recommendation": recommendation[:700],
        "buyer": "",  # not inferable from the signal — left blank rather than guessed
        "angle": angle[:220],
        "risks": risks[:3],
        "best_time": best_time[:180],
        "model": ANALYST_MODEL,
    }


def generate_insight(r: dict) -> Optional[dict]:
    """Return a dict of AI insights, or None if unavailable (never raises)."""
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        return None

    body = {
        "contents": [{"parts": [{"text": _build_prompt(r)}]}],
        "generationConfig": {"temperature": 0.45, "responseMimeType": "application/json"},
    }
    data_bytes = json.dumps(body).encode("utf-8")
    url = _ENDPOINT.format(m=_MODEL) + "?key=" + urllib.parse.quote(key)
    last_exc: Optional[Exception] = None
    for attempt in range(_ATTEMPTS):
        try:
            req = urllib.request.Request(
                url, data=data_bytes,
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=_TIMEOUT, context=_SSL_CTX) as resp:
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
            last_exc = exc
            if attempt + 1 < _ATTEMPTS:
                time.sleep(1.5)
    print(f"[ai] gemini insight unavailable ({_MODEL}): {last_exc}")
    return None
