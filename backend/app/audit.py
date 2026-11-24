"""
Service 2 — Store Audit.

Takes a real Shopify product-export CSV and produces a practical, evidence-based
audit: per-product listing-quality / pricing / inventory checks, a Keep / Fix /
Drop recommendation, an overall Store Health score, and graph-ready aggregates.

Everything here is derived from the seller's ACTUAL catalog data — no fabricated
numbers. It uses only the Python standard library (csv), so it runs anywhere and
stays fast (no network per product; the demand engine can enrich it later).
"""
import csv
import io
import re
from collections import OrderedDict
from typing import List, Optional

from .models import AuditIssue, ProductAudit, SignalBar, StoreAudit

# Shopify export headers vary slightly between stores/versions; match by any of
# these candidate names (case-insensitive).
_FIELDS = {
    "handle": ["Handle"],
    "title": ["Title"],
    "body": ["Body (HTML)", "Body HTML", "Body"],
    "tags": ["Tags"],
    "status": ["Status"],
    "price": ["Variant Price", "Price"],
    "compare_at": ["Variant Compare At Price", "Compare At Price"],
    "inventory": ["Variant Inventory Qty", "Variant Inventory Quantity", "Inventory Qty"],
    "image": ["Image Src", "Image Source"],
    "seo_title": ["SEO Title", "Seo Title"],
    "seo_desc": ["SEO Description", "Seo Description"],
}

_TAG_RE = re.compile(r"<[^>]+>")


def _num(val) -> Optional[float]:
    if val is None:
        return None
    s = str(val).strip().replace(",", "")
    if not s:
        return None
    try:
        return float(s)
    except ValueError:
        return None


def _text_len(html: str) -> int:
    """Length of description text with HTML tags stripped."""
    return len(_TAG_RE.sub(" ", html or "").strip())


class _Resolver:
    """Maps a row's columns to our logical fields, tolerant of header variants."""

    def __init__(self, headers: List[str]):
        lower = {h.lower().strip(): h for h in headers if h}
        self._map = {}
        for key, cands in _FIELDS.items():
            for c in cands:
                if c.lower() in lower:
                    self._map[key] = lower[c.lower()]
                    break

    def get(self, row: dict, key: str) -> str:
        col = self._map.get(key)
        return (row.get(col, "") if col else "") or ""


def _audit_product(handle, title, body, tags, status, price, compare_at,
                   inventory, images, seo_title, seo_desc) -> ProductAudit:
    issues: List[AuditIssue] = []
    score = 100

    # --- Title ---
    t = (title or "").strip()
    if not t:
        issues.append(AuditIssue(field="title", severity="high", message="Missing product title."))
        score -= 30
    elif len(t) < 20:
        issues.append(AuditIssue(field="title", severity="medium",
                                 message=f"Title is short ({len(t)} chars) — aim for 40-70 for search."))
        score -= 10
    elif len(t) > 80:
        issues.append(AuditIssue(field="title", severity="low",
                                 message=f"Title is long ({len(t)} chars) — may get truncated in listings."))
        score -= 4

    # --- Description ---
    dlen = _text_len(body)
    if dlen == 0:
        issues.append(AuditIssue(field="description", severity="high",
                                 message="No product description — hurts conversion and SEO."))
        score -= 22
    elif dlen < 120:
        issues.append(AuditIssue(field="description", severity="medium",
                                 message=f"Thin description ({dlen} chars) — add benefits, specs, use-cases."))
        score -= 10

    # --- Images ---
    if images == 0:
        issues.append(AuditIssue(field="images", severity="high",
                                 message="No product images — shoppers won't buy blind."))
        score -= 22
    elif images < 3:
        issues.append(AuditIssue(field="images", severity="medium",
                                 message=f"Only {images} image(s) — add angles, lifestyle, scale shots."))
        score -= 8

    # --- Tags (discovery) ---
    if not (tags or "").strip():
        issues.append(AuditIssue(field="tags", severity="low",
                                 message="No tags — weakens collections and on-site discovery."))
        score -= 4

    # --- SEO ---
    if not (seo_title or "").strip() or not (seo_desc or "").strip():
        issues.append(AuditIssue(field="seo", severity="medium",
                                 message="Missing SEO title/description — losing free search traffic."))
        score -= 8

    # --- Price ---
    if price is None or price <= 0:
        issues.append(AuditIssue(field="price", severity="high",
                                 message="No price set — product can't sell."))
        score -= 25
    elif compare_at is not None and compare_at > 0 and compare_at <= price:
        issues.append(AuditIssue(field="price", severity="low",
                                 message="Compare-at price is not above price — the 'discount' shows nothing."))
        score -= 4

    # --- Inventory ---
    if inventory is not None and inventory <= 0:
        issues.append(AuditIssue(field="inventory", severity="high",
                                 message="Out of stock — live but unbuyable."))
        score -= 15

    score = max(0, min(100, score))

    # Keep / Fix / Drop
    out_of_stock = inventory is not None and inventory <= 0
    no_price = price is None or price <= 0
    if no_price or not t or score < 35:
        rec = "Drop"
    elif score < 75 or out_of_stock:
        rec = "Fix"
    else:
        rec = "Keep"

    return ProductAudit(
        handle=handle, title=t or "(untitled)", price=price, compare_at=compare_at,
        inventory=inventory, images=images, listing_score=score,
        recommendation=rec, issues=issues,
    )


def audit_csv(raw: str, store_name: Optional[str] = None) -> StoreAudit:
    """Parse a Shopify product-export CSV (text) and return a full StoreAudit."""
    text = (raw or "").strip()
    if not text:
        return StoreAudit(status="error", message="Empty file — upload a Shopify product CSV export.")

    try:
        reader = csv.DictReader(io.StringIO(text))
        headers = reader.fieldnames or []
        if "Handle" not in headers and not any(h and h.lower() == "handle" for h in headers):
            return StoreAudit(
                status="error",
                message="This doesn't look like a Shopify product export (no 'Handle' column).",
            )
        res = _Resolver(headers)

        # Group rows by Handle (variants + extra image rows share a Handle).
        groups: "OrderedDict[str, dict]" = OrderedDict()
        for row in reader:
            handle = res.get(row, "handle").strip()
            if not handle:
                continue
            g = groups.setdefault(handle, {
                "title": "", "body": "", "tags": "", "status": "",
                "seo_title": "", "seo_desc": "", "images": set(),
                "prices": [], "compares": [], "inv": [],
            })
            # The first/primary row carries title/body/seo; later rows may be blanks.
            for f in ("title", "body", "tags", "status", "seo_title", "seo_desc"):
                if not g[f]:
                    g[f] = res.get(row, f).strip()
            img = res.get(row, "image").strip()
            if img:
                g["images"].add(img)
            p = _num(res.get(row, "price"))
            if p is not None:
                g["prices"].append(p)
            c = _num(res.get(row, "compare_at"))
            if c is not None:
                g["compares"].append(c)
            iv = _num(res.get(row, "inventory"))
            if iv is not None:
                g["inv"].append(iv)
    except Exception as exc:
        return StoreAudit(status="error", message=f"Could not parse CSV: {exc}")

    if not groups:
        return StoreAudit(status="error", message="No products found in the file.")

    products: List[ProductAudit] = []
    for handle, g in groups.items():
        price = min(g["prices"]) if g["prices"] else None          # lead (lowest) variant price
        compare_at = max(g["compares"]) if g["compares"] else None
        inventory = int(sum(g["inv"])) if g["inv"] else None       # total units across variants
        products.append(_audit_product(
            handle, g["title"], g["body"], g["tags"], g["status"],
            price, compare_at, inventory, len(g["images"]),
            g["seo_title"], g["seo_desc"],
        ))

    total = len(products)
    counts = {"Keep": 0, "Fix": 0, "Drop": 0}
    for p in products:
        counts[p.recommendation] = counts.get(p.recommendation, 0) + 1
    avg_listing = round(sum(p.listing_score for p in products) / total)

    # Issue breakdown — how many products hit each issue field (graph-ready).
    fields = ["title", "description", "images", "tags", "seo", "price", "inventory"]
    breakdown = []
    for f in fields:
        n = sum(1 for p in products if any(i.field == f for i in p.issues))
        if n:
            breakdown.append(SignalBar(name=f, value=n))
    breakdown.sort(key=lambda s: s.value, reverse=True)

    prices = [p.price for p in products if p.price is not None]
    price_stats = {
        "min": round(min(prices), 2) if prices else None,
        "max": round(max(prices), 2) if prices else None,
        "avg": round(sum(prices) / len(prices), 2) if prices else None,
        "missing": sum(1 for p in products if p.price is None or p.price <= 0),
    }
    in_stock = sum(1 for p in products if p.inventory is None or p.inventory > 0)
    out_stock = sum(1 for p in products if p.inventory is not None and p.inventory <= 0)
    total_units = int(sum(p.inventory for p in products if p.inventory is not None))
    inventory_stats = {"in_stock": in_stock, "out_of_stock": out_stock, "total_units": total_units}

    # Store health: listing quality (70%) + in-stock coverage (30%).
    stock_ratio = in_stock / total if total else 0
    store_health = round(0.7 * avg_listing + 0.3 * stock_ratio * 100)
    store_health = max(0, min(100, store_health))

    # Worst offenders first so the demo shows actionable items up top.
    rank = {"Drop": 0, "Fix": 1, "Keep": 2}
    products.sort(key=lambda p: (rank.get(p.recommendation, 3), p.listing_score))

    return StoreAudit(
        status="ok",
        store_name=store_name,
        store_health=store_health,
        total_products=total,
        counts=counts,
        avg_listing_score=avg_listing,
        issue_breakdown=breakdown,
        price_stats=price_stats,
        inventory_stats=inventory_stats,
        products=products,
    )
