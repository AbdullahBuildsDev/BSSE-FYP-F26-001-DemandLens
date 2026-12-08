"""
Service 2 — Store Audit (multi-platform).

Takes a real product-listing export (Shopify, eBay, Walmart, or a generic CSV)
and produces a practical, evidence-based audit: per-product listing-quality /
pricing / inventory checks, a Keep / Fix / Drop recommendation, an overall Store
Health score, and graph-ready aggregates.

Everything is derived from the seller's ACTUAL catalog data — no fabricated
numbers. Column names differ across platforms, so we resolve logical fields from
a list of known aliases and only run the checks for which the file has data.
Standard library only (csv) — fast, no network per product.
"""
import csv
import io
import re
from collections import OrderedDict
from typing import Dict, List, Optional

from .models import AuditIssue, ProductAudit, SignalBar, StoreAudit

# Logical field -> accepted column names (case-insensitive) across platforms.
# Logical field -> accepted column names (case-insensitive) across platforms:
# Shopify, eBay, Walmart, WooCommerce, Etsy, and generic CSV/Excel exports.
_FIELDS: Dict[str, List[str]] = {
    "identity": ["Handle", "Item number", "Item ID", "ItemID", "Custom label (SKU)",
                 "Custom label", "CustomLabel", "SKU", "Variant SKU", "Product Id",
                 "Offer ID", "Seller SKU", "ID", "post_id"],
    "title": ["Title", "Product Name", "Item Name", "Name", "Product Title",
              "Listing Title", "post_title"],
    "body": ["Body (HTML)", "Body HTML", "Body", "Description", "Short Description",
             "Short description", "Product Description", "Long Description",
             "post_content", "post_excerpt"],
    "tags": ["Tags", "Keywords", "Categories", "Product Categories", "Tax:product_cat",
             "Tax:product_tag", "Product Category", "Product Type", "Shelf Name",
             "Primary Category Path"],
    "status": ["Status", "Published", "Listing Status", "post_status"],
    "price": ["Variant Price", "Price", "Current price", "Start price",
              "Buy It Now price", "Site Price", "Your Price", "Sale Price",
              "Regular price", "sale_price", "regular_price", "_price"],
    "compare_at": ["Variant Compare At Price", "Compare At Price", "MSRP", "MAP",
                   "Was price", "List Price", "regular_price"],
    "inventory": ["Variant Inventory Qty", "Variant Inventory Quantity",
                  "Available quantity", "Quantity", "Qty", "Inventory", "Stock",
                  "Quantity Available", "stock", "In stock?", "_stock"],
    "image": ["Image Src", "Image Source", "Main Image URL", "PicURL", "Picture URL",
              "Image URL", "Image", "Main Image", "Images", "IMAGE1", "Image 1",
              "Primary Image URL"],
    "seo_title": ["SEO Title", "Seo Title", "Meta Title"],
    "seo_desc": ["SEO Description", "Seo Description", "Meta Description"],
    # Walmart Marketplace Item Report specifics — only used when present.
    "publish": ["Publish Status"],
    "searchable": ["Searchable?", "Searchable"],
    "buybox": ["Buy Box Eligible", "Buy Box Won"],
    "competitor_price": ["Competitor Price"],
    "reviews": ["Reviews Count", "Review Count", "Number of Reviews"],
}

# Detects Etsy IMAGE1..IMAGE10 / "Image 1" style columns so multi-image, one-row
# exports (Etsy, some WooCommerce) get a correct image count.
_IMG_COL_RE = re.compile(r"^(image|img|picture|pic)\s*url?\s*\d*$|^image\s*\d+$", re.I)

# Tokens that mark a real header row (used to skip report preambles / BOM).
_HEADER_TOKENS = {c.lower() for cands in _FIELDS.values() for c in cands}
_TAG_RE = re.compile(r"<[^>]+>")


def _num(val) -> Optional[float]:
    if val is None:
        return None
    s = re.sub(r"[^0-9.\-]", "", str(val).strip())
    if not s or s in {"-", ".", "-."}:
        return None
    try:
        return float(s)
    except ValueError:
        return None


def _text_len(html: str) -> int:
    return len(_TAG_RE.sub(" ", html or "").strip())


def _plain_excerpt(html: str, limit: int = 400) -> str:
    """Strip HTML tags and collapse whitespace to a short plain-text excerpt."""
    txt = _TAG_RE.sub(" ", html or "")
    txt = re.sub(r"\s+", " ", txt).strip()
    return txt[:limit]


class _Resolver:
    def __init__(self, headers: List[str]):
        lower = {h.lower().strip(): h for h in headers if h}
        self._map: Dict[str, str] = {}
        for key, cands in _FIELDS.items():
            for c in cands:
                if c.lower() in lower:
                    self._map[key] = lower[c.lower()]
                    break
        # Fallbacks for exports with decorated/location-specific column names
        # (e.g. Shopify "Inventory Available: <Location>", SEO metafields).
        if "inventory" not in self._map:
            for low, orig in lower.items():
                if low.startswith("inventory available"):
                    self._map["inventory"] = orig
                    break
        if "seo_title" not in self._map:
            for low, orig in lower.items():
                if "title_tag" in low:
                    self._map["seo_title"] = orig
                    break
        if "seo_desc" not in self._map:
            for low, orig in lower.items():
                if "description_tag" in low:
                    self._map["seo_desc"] = orig
                    break

        # All image-bearing columns (Shopify single col + Etsy IMAGE1..N), minus
        # non-URL image fields like "Image Alt Text".
        known_img = {c.lower() for c in _FIELDS["image"]}
        self.image_cols: List[str] = []
        for low, orig in lower.items():
            if "alt" in low:
                continue
            if low in known_img or _IMG_COL_RE.match(low):
                self.image_cols.append(orig)
        # Formats like Walmart's Item Report carry a single "Primary Image URL"
        # per item by design — one URL there does NOT mean the live listing has
        # only one photo, so the "add more angles" check only applies when the
        # file actually has multiple image slots (Shopify multi-row, Etsy IMAGE1..N).
        self.multi_image = len(self.image_cols) > 1

    def has(self, key: str) -> bool:
        if key == "image":
            return bool(self.image_cols)
        return key in self._map

    def images_in(self, row: dict) -> List[str]:
        """Non-empty image URLs across every image column in this row."""
        out = []
        for col in self.image_cols:
            v = (row.get(col, "") or "").strip()
            if v:
                out.append(v)
        return out

    def get(self, row: dict, key: str) -> str:
        col = self._map.get(key)
        return (row.get(col, "") if col else "") or ""


def _find_header(lines: List[str]) -> int:
    """Index of the first line that looks like a real header row (>=2 known cols)."""
    for i, line in enumerate(lines[:20]):
        cells = [c.strip().lower() for c in line.split(",")]
        if sum(1 for c in cells if c in _HEADER_TOKENS) >= 2:
            return i
    return 0


def _audit_product(res: _Resolver, handle, title, body, tags, seo_title, seo_desc,
                   price, compare_at, inventory, images, wm=None) -> ProductAudit:
    """Score a product; only penalise checks whose column exists in the file."""
    issues: List[AuditIssue] = []
    score = 100

    if res.has("title"):
        t = (title or "").strip()
        if not t:
            issues.append(AuditIssue(field="title", severity="high", message="Missing product title."))
            score -= 30
        elif len(t) < 20:
            issues.append(AuditIssue(field="title", severity="medium",
                                     message=f"Short title ({len(t)} chars) — aim for 40-70 for search."))
            score -= 10
        elif len(t) > 80:
            issues.append(AuditIssue(field="title", severity="low",
                                     message=f"Long title ({len(t)} chars) — may get truncated."))
            score -= 4
    else:
        t = (title or "").strip()

    if res.has("body"):
        dlen = _text_len(body)
        if dlen == 0:
            issues.append(AuditIssue(field="description", severity="high",
                                     message="No product description — hurts conversion and SEO."))
            score -= 22
        elif dlen < 120:
            issues.append(AuditIssue(field="description", severity="medium",
                                     message=f"Thin description ({dlen} chars) — add benefits and specs."))
            score -= 10

    if res.has("image"):
        if images == 0:
            issues.append(AuditIssue(field="images", severity="high",
                                     message="No product images — shoppers won't buy blind."))
            score -= 22
        elif images < 3 and res.multi_image:
            issues.append(AuditIssue(field="images", severity="medium",
                                     message=f"Only {images} image(s) — add angles and lifestyle shots."))
            score -= 8

    if res.has("tags") and not (tags or "").strip():
        issues.append(AuditIssue(field="tags", severity="low",
                                 message="No tags/keywords — weakens on-site discovery."))
        score -= 4

    if res.has("seo_title") or res.has("seo_desc"):
        if not (seo_title or "").strip() or not (seo_desc or "").strip():
            issues.append(AuditIssue(field="seo", severity="medium",
                                     message="Missing SEO title/description — losing free search traffic."))
            score -= 8

    if res.has("price"):
        if price is None or price <= 0:
            issues.append(AuditIssue(field="price", severity="high",
                                     message="No price set — product can't sell."))
            score -= 25
        elif compare_at is not None and compare_at > 0 and compare_at <= price:
            issues.append(AuditIssue(field="price", severity="low",
                                     message="Compare-at price isn't above price — the 'discount' shows nothing."))
            score -= 4

    out_of_stock = False
    if res.has("inventory") and inventory is not None and inventory <= 0:
        out_of_stock = True
        issues.append(AuditIssue(field="inventory", severity="high",
                                 message="Out of stock — live but unbuyable."))
        score -= 15

    # Walmart Marketplace specifics — a listing can be live-but-broken in ways
    # other platforms don't expose: publish state, searchability, Buy Box,
    # competitor price. Each only runs when that column is present.
    wm = wm or {}
    if res.has("publish"):
        ps = (wm.get("publish") or "").strip().upper()
        if ps and ps != "PUBLISHED":
            if ps == "SYSTEM_PROBLEM":
                issues.append(AuditIssue(field="publish", severity="high",
                    message="Listing has a system problem on Walmart — not visible to shoppers."))
                score -= 25
            else:  # UNPUBLISHED / IN_PROGRESS / STAGE etc.
                issues.append(AuditIssue(field="publish", severity="high",
                    message=f"Not published on Walmart ({ps.title().replace('_', ' ')}) — the item isn't live."))
                score -= 20

    if res.has("searchable") and (wm.get("searchable") or "").strip().lower() in {"no", "false", "n", "0"}:
        issues.append(AuditIssue(field="searchable", severity="medium",
            message="Not searchable on Walmart — won't show up in search results."))
        score -= 10

    if res.has("buybox") and (wm.get("buybox") or "").strip().lower() in {"no", "false", "n", "0"}:
        issues.append(AuditIssue(field="buybox", severity="medium",
            message="Not winning the Buy Box — most sales go to other sellers."))
        score -= 10

    if res.has("competitor_price"):
        comp = wm.get("competitor")
        if comp and comp > 0 and price and price > comp * 1.02:
            issues.append(AuditIssue(field="competitor", severity="medium",
                message=f"Priced above the competitor (${price:,.2f} vs ${comp:,.2f}) — you may lose the sale."))
            score -= 8

    if res.has("reviews"):
        rv = wm.get("reviews")
        if rv is not None and rv <= 0:
            issues.append(AuditIssue(field="reviews", severity="low",
                message="No reviews yet — social proof lifts conversion."))
            score -= 3

    score = max(0, min(100, score))

    no_price = res.has("price") and (price is None or price <= 0)
    no_title = res.has("title") and not t
    if no_price or no_title or score < 35:
        rec = "Drop"
    elif score < 75 or out_of_stock:
        rec = "Fix"
    else:
        rec = "Keep"

    return ProductAudit(
        handle=handle, title=t or "(untitled)", description=_plain_excerpt(body),
        price=price, compare_at=compare_at,
        inventory=inventory, images=images, listing_score=score,
        recommendation=rec, issues=issues,
    )


def audit_csv(raw: str, store_name: Optional[str] = None) -> StoreAudit:
    text = (raw or "").lstrip("﻿").strip()
    if not text:
        return StoreAudit(status="error", message="Empty file — upload a product CSV export.")

    lines = text.splitlines()
    hdr = _find_header(lines)
    body_text = "\n".join(lines[hdr:])

    try:
        reader = csv.DictReader(io.StringIO(body_text))
        headers = reader.fieldnames or []
        res = _Resolver(headers)

        # Must have at least title or price to audit — otherwise it's not a listings export.
        if not (res.has("title") or res.has("price")):
            if res.has("identity"):
                return StoreAudit(
                    status="error",
                    message="This export has listing IDs/SKUs but no product details "
                            "(no title, price or quantity). It looks like a report, not a "
                            "listings export — on eBay download the Active listings report, "
                            "on Shopify the Products CSV, on Walmart the Item/Spec export.",
                )
            return StoreAudit(
                status="error",
                message="Couldn't find product columns (title, price, quantity). Upload a "
                        "product listings export from Shopify, eBay or Walmart.",
            )

        is_shopify = res.has("identity") and any(h.lower() == "handle" for h in headers)

        groups: "OrderedDict[str, dict]" = OrderedDict()
        auto_i = 0
        for row in reader:
            ident = res.get(row, "identity").strip()
            if not ident:
                # Shopify image/variant rows have a blank handle in some exports; skip.
                # Non-Shopify rows without an id get a synthetic one (one product per row).
                if is_shopify:
                    continue
                auto_i += 1
                ident = f"row-{auto_i}"
            g = groups.setdefault(ident, {
                "title": "", "body": "", "tags": "", "seo_title": "", "seo_desc": "",
                "images": set(), "prices": [], "compares": [], "inv": [],
                "publish": "", "searchable": "", "buybox": "",
                "reviews": None, "competitor": None,
            })
            for f in ("title", "body", "tags", "seo_title", "seo_desc",
                      "publish", "searchable", "buybox"):
                if not g[f]:
                    g[f] = res.get(row, f).strip()
            for img in res.images_in(row):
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
            if g["reviews"] is None:
                g["reviews"] = _num(res.get(row, "reviews"))
            if g["competitor"] is None:
                g["competitor"] = _num(res.get(row, "competitor_price"))
    except Exception as exc:
        return StoreAudit(status="error", message=f"Could not parse CSV: {exc}")

    if not groups:
        return StoreAudit(status="error", message="No products found in the file.")

    # A format is "multi-image capable" if it has several image columns (Etsy
    # IMAGE1..N) or any product aggregated more than one image across rows
    # (Shopify's single Image Src column spread over variant rows). Single-image
    # formats like Walmart's Item Report cap at one URL per item, so the
    # "add more angles" check must not fire for them.
    if not res.multi_image:
        res.multi_image = any(len(g["images"]) > 1 for g in groups.values())

    products: List[ProductAudit] = []
    for ident, g in groups.items():
        price = min(g["prices"]) if g["prices"] else None
        compare_at = max(g["compares"]) if g["compares"] else None
        inventory = int(sum(g["inv"])) if g["inv"] else None
        products.append(_audit_product(
            res, ident, g["title"], g["body"], g["tags"], g["seo_title"], g["seo_desc"],
            price, compare_at, inventory, len(g["images"]),
            wm={"publish": g["publish"], "searchable": g["searchable"],
                "buybox": g["buybox"], "reviews": g["reviews"], "competitor": g["competitor"]},
        ))

    total = len(products)
    counts = {"Keep": 0, "Fix": 0, "Drop": 0}
    for p in products:
        counts[p.recommendation] = counts.get(p.recommendation, 0) + 1
    avg_listing = round(sum(p.listing_score for p in products) / total)

    fields = ["title", "description", "images", "tags", "seo", "price", "inventory",
              "publish", "searchable", "buybox", "competitor", "reviews"]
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
        "missing": sum(1 for p in products if p.price is None or p.price <= 0) if res.has("price") else 0,
    }
    has_inv = res.has("inventory")
    in_stock = sum(1 for p in products if p.inventory is None or p.inventory > 0)
    out_stock = sum(1 for p in products if p.inventory is not None and p.inventory <= 0)
    total_units = int(sum(p.inventory for p in products if p.inventory is not None))
    inventory_stats = {"in_stock": in_stock, "out_of_stock": out_stock, "total_units": total_units}

    stock_ratio = in_stock / total if (total and has_inv) else 1
    store_health = round(0.7 * avg_listing + 0.3 * stock_ratio * 100)
    store_health = max(0, min(100, store_health))

    rank = {"Drop": 0, "Fix": 1, "Keep": 2}
    products.sort(key=lambda p: (rank.get(p.recommendation, 3), p.listing_score))

    # Big catalogs: aggregates cover every product, but only ship the worst 200
    # rows so the payload and table stay fast.
    shown = products[:200]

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
        products=shown,
    )
