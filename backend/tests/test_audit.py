"""Tests for Service 2 — Store Audit (CSV → audit)."""
import os

from app.audit import audit_csv

_SAMPLE = os.path.join(os.path.dirname(__file__), "sample_shopify.csv")


def _load():
    with open(_SAMPLE, encoding="utf-8") as f:
        return audit_csv(f.read(), store_name="The AC Outlet")


def test_parses_and_groups_products():
    a = _load()
    assert a.status == "ok"
    assert a.store_name == "The AC Outlet"
    # 6 unique handles despite extra image rows sharing a handle.
    assert a.total_products == 6


def test_recommendations_vary():
    a = _load()
    recs = {p.handle: p.recommendation for p in a.products}
    # Full, in-stock, well-described product with 3 images → Keep.
    assert recs["air-purifier-hepa"] == "Keep"
    assert recs["portable-ac-unit"] == "Keep"
    # No price at all → Drop.
    assert recs["dehumidifier-50pint"] == "Drop"
    # Out of stock but otherwise decent → Fix.
    assert recs["tower-fan-oscillating"] == "Fix"
    # Thin title/description, 1 image, no SEO → Fix.
    assert recs["mini-fridge"] == "Fix"


def test_counts_and_health():
    a = _load()
    assert sum(a.counts.values()) == a.total_products
    assert 0 <= a.store_health <= 100
    assert 0 <= a.avg_listing_score <= 100


def test_image_counting_and_grouping():
    a = _load()
    by_handle = {p.handle: p for p in a.products}
    assert by_handle["air-purifier-hepa"].images == 3
    assert by_handle["portable-ac-unit"].images == 3
    assert by_handle["mini-fridge"].images == 1


def test_inventory_and_price_stats():
    a = _load()
    assert a.inventory_stats["out_of_stock"] >= 1          # tower fan is 0
    assert a.price_stats["missing"] >= 1                   # dehumidifier has no price
    assert a.price_stats["min"] is not None


def test_issue_breakdown_present():
    a = _load()
    fields = {b.name for b in a.issue_breakdown}
    assert "price" in fields or "images" in fields
    for b in a.issue_breakdown:
        assert b.value > 0


def test_bad_input_is_handled():
    assert audit_csv("").status == "error"
    assert audit_csv("foo,bar\n1,2").status == "error"   # no Handle column
