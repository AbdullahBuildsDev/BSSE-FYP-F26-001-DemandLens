"""
Service 2 — live Shopify connect.

Pulls a store's real products straight from the Shopify Admin GraphQL API using a
custom-app access token (the client creates the token in their own admin and
pastes shop + token into DemandLens). We convert the products into the same CSV
shape the audit engine already understands and hand it to `audit_csv`.

- Standard library only (urllib) — no new dependencies, same as the Wikipedia signal.
- The access token is used for this request only. It is NEVER stored or logged.
- The shop domain is validated so we can only ever call *.myshopify.com.
"""
import csv
import io
import json
import os
import re
import ssl
import time
import urllib.error
import urllib.request
from typing import Optional, Tuple

from .audit import audit_csv
from .models import StoreAudit

try:
    import certifi
    _SSL_CTX = ssl.create_default_context(cafile=certifi.where())
except Exception:
    _SSL_CTX = ssl.create_default_context()

# Current stable Admin API version; override with SHOPIFY_API_VERSION if needed.
_API_VERSION = os.environ.get("SHOPIFY_API_VERSION", "2026-10")
_PAGE_SIZE = int(os.environ.get("SHOPIFY_PAGE_SIZE", "100"))
_MAX_PRODUCTS = int(os.environ.get("SHOPIFY_MAX_PRODUCTS", "1200"))
_TIMEOUT = int(os.environ.get("SHOPIFY_TIMEOUT", "25"))

_SHOP_RE = re.compile(r"^[a-z0-9][a-z0-9-]*\.myshopify\.com$")

_QUERY = """
query Products($n: Int!, $after: String) {
  products(first: $n, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes {
      handle
      title
      descriptionHtml
      tags
      status
      seo { title description }
      images(first: 10) { nodes { url } }
      variants(first: 1) { nodes { price compareAtPrice inventoryQuantity } }
    }
  }
}
"""

_COLUMNS = [
    "Handle", "Title", "Body (HTML)", "Tags", "Status",
    "Variant Price", "Variant Compare At Price", "Variant Inventory Qty",
    "SEO Title", "SEO Description", "Image Src",
]


class ShopifyError(Exception):
    """A clean, user-facing failure reason."""


def normalize_shop(shop: str) -> str:
    """Accept 'store', 'store.myshopify.com' or a full URL; return the domain."""
    s = (shop or "").strip().lower()
    s = re.sub(r"^https?://", "", s)
    s = s.split("/")[0].strip()
    if s and "." not in s:
        s = f"{s}.myshopify.com"
    return s


def _graphql(shop: str, token: str, after: Optional[str]) -> dict:
    body = json.dumps({"query": _QUERY, "variables": {"n": _PAGE_SIZE, "after": after}}).encode()
    url = f"https://{shop}/admin/api/{_API_VERSION}/graphql.json"
    req = urllib.request.Request(
        url, data=body, method="POST",
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Shopify-Access-Token": token,
            "User-Agent": "DemandLens/1.0 (store audit)",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=_TIMEOUT, context=_SSL_CTX) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            raise ShopifyError(
                "Shopify rejected the access token. Check the token is correct and the "
                "custom app has the 'read_products' scope."
            )
        if e.code == 404:
            raise ShopifyError("Store not found. Check the store domain (e.g. your-store.myshopify.com).")
        if e.code == 429:
            raise ShopifyError("Shopify is rate-limiting the request. Try again in a moment.")
        raise ShopifyError(f"Shopify API error (HTTP {e.code}).")
    except urllib.error.URLError:
        raise ShopifyError("Couldn't reach Shopify. Check the store domain and your connection.")

    if payload.get("errors"):
        msg = "; ".join(e.get("message", "") for e in payload["errors"])[:200]
        raise ShopifyError(f"Shopify query failed: {msg or 'unknown error'}")
    return payload.get("data", {}) or {}


def fetch_products_csv(shop: str, token: str) -> Tuple[str, int]:
    """Return (csv_text, product_count). Raises ShopifyError on failure."""
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(_COLUMNS)

    count = 0
    after: Optional[str] = None
    pages = 0
    while True:
        data = _graphql(shop, token, after)
        conn = data.get("products") or {}
        nodes = conn.get("nodes") or []
        for p in nodes:
            variant = ((p.get("variants") or {}).get("nodes") or [{}])
            v = variant[0] if variant else {}
            seo = p.get("seo") or {}
            images = [img.get("url", "") for img in ((p.get("images") or {}).get("nodes") or [])]
            first_img = images[0] if images else ""
            w.writerow([
                p.get("handle", ""),
                p.get("title", ""),
                p.get("descriptionHtml", ""),
                p.get("tags") and ", ".join(p["tags"]) if isinstance(p.get("tags"), list) else (p.get("tags") or ""),
                p.get("status", ""),
                v.get("price", "") or "",
                v.get("compareAtPrice", "") or "",
                "" if v.get("inventoryQuantity") is None else v.get("inventoryQuantity"),
                seo.get("title", "") or "",
                seo.get("description", "") or "",
                first_img,
            ])
            # Extra image rows (Shopify export style) so image counts are accurate.
            for extra in images[1:]:
                w.writerow([p.get("handle", ""), "", "", "", "", "", "", "", "", "", extra])
            count += 1

        page_info = conn.get("pageInfo") or {}
        after = page_info.get("endCursor")
        pages += 1
        if not page_info.get("hasNextPage") or count >= _MAX_PRODUCTS or pages >= 40:
            break
        time.sleep(0.4)  # gentle on the cost-based rate limit

    if count == 0:
        raise ShopifyError("This store has no products to audit yet.")
    return buf.getvalue(), count


def audit_shopify_store(shop: str, token: str, store_name: Optional[str] = None) -> StoreAudit:
    """Connect to a Shopify store and return a full StoreAudit."""
    domain = normalize_shop(shop)
    if not _SHOP_RE.match(domain):
        return StoreAudit(
            status="error",
            message="Enter a valid Shopify store domain, e.g. your-store.myshopify.com.",
        )
    if not (token or "").strip():
        return StoreAudit(status="error", message="Paste the Admin API access token for the store.")

    try:
        csv_text, _ = fetch_products_csv(domain, token.strip())
    except ShopifyError as e:
        return StoreAudit(status="error", message=str(e))
    except Exception:
        return StoreAudit(status="error", message="Couldn't pull products from Shopify. Please try again.")

    name = (store_name or "").strip() or domain.replace(".myshopify.com", "")
    return audit_csv(csv_text, store_name=name)
