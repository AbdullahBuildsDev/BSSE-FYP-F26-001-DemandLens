"use client";

import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  Store,
  Gauge,
  Package,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Wrench,
  Trash2,
  FileDown,
  Wand2,
  Copy,
  Check,
  LineChart,
} from "lucide-react";
import { fetchAudit, connectShopify, rewriteListing, type StoreAudit, type ProductAudit, type ListingRewrite } from "@/lib/api";
import { ConnectSources } from "./connect-sources";
import { DonutChart, HBar, Scatter2D, StackedBar100, type ScatterPoint } from "./charts";

const SAMPLE_CSV = `Handle,Title,Body (HTML),Vendor,Type,Tags,Variant Price,Variant Compare At Price,Variant Inventory Qty,Image Src,SEO Title,SEO Description,Status
portable-ac-unit,Portable Air Conditioner 12000 BTU with Remote,"<p>Cool any room fast with this 12000 BTU portable air conditioner. Includes remote, washable filter and a 24-hour timer.</p>",The AC Outlet,Cooling,"ac,cooling,summer",399.00,499.00,14,https://cdn.example.com/ac-1.jpg,Portable AC 12000 BTU,Quiet 12000 BTU portable air conditioner with remote.,active
portable-ac-unit,,,,,,,,,https://cdn.example.com/ac-2.jpg,,,
portable-ac-unit,,,,,,,,,https://cdn.example.com/ac-3.jpg,,,
mini-fridge,Mini Fridge,"<p>Small fridge.</p>",The AC Outlet,Cooling,,129.00,,6,https://cdn.example.com/fridge-1.jpg,,,active
tower-fan-oscillating,Oscillating Tower Fan 42 inch with Timer and Remote,"<p>42-inch oscillating tower fan with three speeds, a sleep mode and a remote.</p>",The AC Outlet,Cooling,"fan,cooling",89.00,,0,https://cdn.example.com/fan-1.jpg,Oscillating Tower Fan 42in,Slim 42-inch oscillating tower fan.,active
dehumidifier-50pint,Dehumidifier 50 Pint,,The AC Outlet,Cooling,,,,20,,,,active
air-purifier-hepa,HEPA Air Purifier for Large Rooms with True HEPA Filter,"<p>True HEPA air purifier covering up to 1500 sq ft. Captures 99.97% of dust, pollen and smoke.</p>",The AC Outlet,Air Quality,"purifier,hepa",159.00,199.00,30,https://cdn.example.com/purifier-1.jpg,HEPA Air Purifier,True HEPA air purifier for large rooms.,active
air-purifier-hepa,,,,,,,,,https://cdn.example.com/purifier-2.jpg,,,
space-heater-ceramic,Ceramic Space Heater 1500W,"<p>Compact ceramic heater with tip-over protection and adjustable thermostat.</p>",The AC Outlet,Heating,"heater,winter",49.00,39.00,8,https://cdn.example.com/heater-1.jpg,,,active`;

const REC = {
  Keep: { icon: CheckCircle2, cls: "bg-[#e7f6ec] text-[#16843c]", dot: "#16a34a" },
  Fix: { icon: Wrench, cls: "bg-[#fbf0d9] text-[#a4700a]", dot: "#e0a106" },
  Drop: { icon: Trash2, cls: "bg-[#fde7e5] text-[#c0372e]", dot: "#e0443b" },
} as const;

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

// RFC-4180 CSV cell: quote and double any inner quotes.
function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function exportAuditCsv(d: StoreAudit) {
  const header = ["Handle", "Title", "Recommendation", "Listing score", "Price", "Compare at", "Inventory", "Images", "Issues"];
  const rows = d.products.map((p) => [
    p.handle,
    p.title,
    p.recommendation,
    p.listing_score,
    p.price ?? "",
    p.compare_at ?? "",
    p.inventory ?? "",
    p.images,
    p.issues.map((i) => i.message).join(" | "),
  ]);
  const csv = [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const name = (d.store_name || "store").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  a.href = url;
  a.download = `demandlens-audit-${name}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function StoreAudit({
  onApi,
  onResearch,
}: {
  onApi?: (online: boolean) => void;
  onResearch?: (q: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StoreAudit | null>(null);

  async function runAudit(csv: string, store?: string) {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetchAudit(csv, store);
      onApi?.(true);
      if (res.status !== "ok") setError(res.message || "Couldn't read that file.");
      else setData(res);
    } catch {
      setError("Couldn't reach the DemandLens API. Please try again.");
      onApi?.(false);
    } finally {
      setLoading(false);
    }
  }

  async function runShopify(shop: string, token: string, store: string) {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await connectShopify(shop, token, store);
      onApi?.(true);
      if (res.status !== "ok") setError(res.message || "Couldn't connect to that store.");
      else setData(res);
    } catch {
      setError("Couldn't reach the DemandLens API. Please try again.");
      onApi?.(false);
    } finally {
      setLoading(false);
    }
  }

  function handleError(msg: string) {
    setError(msg || null);
    if (msg) setData(null);
  }

  return (
    <div className="mx-auto w-full max-w-[1160px] px-7 py-7">
      <div className="mb-5">
        <h1 className="font-[family-name:var(--font-sora)] text-[23px] font-extrabold text-ink">
          Store Audit
        </h1>
        <p className="mt-1 text-sm text-muted">
          Connect your store or upload an export — get a <em className="text-teal not-italic">Keep / Fix / Drop</em> verdict for every product, with real reasons.
        </p>
      </div>

      {/* how it works — explainer strip */}
      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
        {[
          { n: 1, t: "Connect or upload", d: "Link Shopify / Google Sheets, or drop in a CSV / Excel export." },
          { n: 2, t: "We audit every product", d: "Listing quality, pricing, inventory and SEO — all checked." },
          { n: 3, t: "Get an action plan", d: "Keep, Fix or Drop each product, plus a store health score." },
        ].map((s) => (
          <div key={s.n} className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
            <span className="grid size-6 place-items-center rounded-md bg-teal text-[12px] font-bold text-white">{s.n}</span>
            <h3 className="mt-2.5 text-[14px] font-semibold text-ink">{s.t}</h3>
            <p className="mt-1 text-[12.5px] text-muted">{s.d}</p>
          </div>
        ))}
      </div>

      {/* connect your data */}
      <ConnectSources
        onCsv={(csv, name) => runAudit(csv, name)}
        onShopify={(shop, token, store) => runShopify(shop, token, store)}
        onError={handleError}
        onSample={() => runAudit(SAMPLE_CSV, "The AC Outlet")}
        busy={loading}
      />

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 grid grid-cols-12 gap-4">
            <div className="col-span-12 h-[120px] animate-pulse rounded-2xl bg-slate-200/70" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="col-span-3 h-[96px] animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
            <div className="col-span-5 h-[280px] animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="col-span-7 h-[280px] animate-pulse rounded-2xl bg-slate-200/70" />
          </motion.div>
        )}

        {error && !loading && (
          <motion.p key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 rounded-xl border border-[#f3c9c5] bg-[#fbe4e2] px-4 py-3.5 text-sm text-[#9b2820]">
            {error}
          </motion.p>
        )}

        {data && !loading && <Report key="report" d={data} onResearch={onResearch} />}
      </AnimatePresence>
    </div>
  );
}

function Report({ d, onResearch }: { d: StoreAudit; onResearch?: (q: string) => void }) {
  const pie = [
    { name: "Keep", value: d.counts.Keep || 0, color: "#16a34a" },
    { name: "Fix", value: d.counts.Fix || 0, color: "#e0a106" },
    { name: "Drop", value: d.counts.Drop || 0, color: "#e0443b" },
  ].filter((p) => p.value > 0);

  const issues = d.issue_breakdown.slice(0, 7).map((b) => ({ name: b.name, value: b.value }));

  // Price vs listing quality — one dot per product with a real price, colored by verdict.
  const recDot: Record<string, string> = { Keep: "#16a34a", Fix: "#e0a106", Drop: "#e0443b" };
  const scatter: ScatterPoint[] = d.products
    .filter((p) => p.price != null)
    .map((p) => ({ x: Number(p.price), y: p.listing_score, name: p.title, group: p.recommendation }));

  // Inventory mix — real in-stock vs out-of-stock counts.
  const inv = d.inventory_stats || {};
  const invMix = [
    { name: "In stock", value: inv.in_stock ?? 0, color: "#16a34a" },
    { name: "Out of stock", value: inv.out_of_stock ?? 0, color: "#e0443b" },
  ].filter((s) => s.value > 0);

  const ps = d.price_stats || {};

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
      initial="hidden"
      animate="show"
      className="mt-5 grid grid-cols-12 gap-4"
    >
      {/* health hero */}
      <motion.div variants={item} className="col-span-12 flex items-center gap-6 rounded-2xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <HealthRing value={d.store_health} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <Store className="size-5 text-teal" />
            <span className="font-[family-name:var(--font-sora)] text-[21px] font-bold text-ink">{d.store_name || "Your store"}</span>
            <span className="rounded-full bg-teal-soft px-3 py-1 text-[12px] font-bold text-teal-dark">{d.total_products} products</span>
          </div>
          <p className="mt-2 max-w-[70ch] text-[13.5px] text-muted">
            Store health is {d.store_health}/100, blending listing quality ({d.avg_listing_score}/100 avg) with in-stock coverage.
            {" "}{d.counts.Drop || 0} product(s) need dropping, {d.counts.Fix || 0} need fixing, {d.counts.Keep || 0} are good to keep.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Tag label="Keep" n={d.counts.Keep || 0} rec="Keep" />
            <Tag label="Fix" n={d.counts.Fix || 0} rec="Fix" />
            <Tag label="Drop" n={d.counts.Drop || 0} rec="Drop" />
          </div>
        </div>
      </motion.div>

      {/* KPIs */}
      <Kpi icon={Gauge} k="Store health" v={`${d.store_health}`} sub="/100 overall" />
      <Kpi icon={Package} k="Products" v={`${d.total_products}`} sub="analysed" />
      <Kpi icon={Sparkles} k="Avg listing" v={`${d.avg_listing_score}`} sub="/100 quality" />
      <Kpi icon={AlertTriangle} k="Out of stock" v={`${d.inventory_stats.out_of_stock ?? 0}`} sub="live but unbuyable" />

      {/* Keep/Fix/Drop donut */}
      <motion.div variants={item} className="col-span-5 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <h3 className="mb-2 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Keep / Fix / Drop</h3>
        <DonutChart data={pie} height={224} centerLabel="products" />
        <div className="mt-1 flex justify-center gap-4 text-[12px]">
          {pie.map((p) => (
            <span key={p.name} className="flex items-center gap-1.5 text-muted">
              <span className="size-2.5 rounded-full" style={{ background: p.color }} /> {p.name} ({p.value})
            </span>
          ))}
        </div>
      </motion.div>

      {/* top issues */}
      <motion.div variants={item} className="col-span-7 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <h3 className="mb-3.5 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Top issues across the store</h3>
        {issues.length > 0 ? (
          <HBar data={issues} height={224} name="Products affected" />
        ) : (
          <div className="grid h-[224px] place-items-center text-[13px] text-muted">No listing issues found — clean catalog.</div>
        )}
      </motion.div>

      {/* price vs listing quality */}
      <motion.div variants={item} className="col-span-7 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <h3 className="mb-1 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Price vs listing quality</h3>
        <p className="mb-2 text-[12px] text-faint">
          Each dot is a product. Bottom-right = priced high but poorly listed — fix these first.
        </p>
        {scatter.length > 0 ? (
          <Scatter2D
            points={scatter}
            groups={["Keep", "Fix", "Drop"]}
            colorFor={(g) => recDot[g] ?? "#9b96ad"}
            xName="Price"
            yName="Listing score"
            xPrefix="$"
            height={296}
          />
        ) : (
          <div className="grid h-[296px] place-items-center text-[13px] text-muted">No priced products to plot.</div>
        )}
      </motion.div>

      {/* inventory + price stats */}
      <motion.div variants={item} className="col-span-5 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Inventory &amp; pricing</h3>
        {invMix.length > 0 ? (
          <>
            <StackedBar100 segments={invMix} height={64} />
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
              {invMix.map((s) => (
                <span key={s.name} className="inline-flex items-center gap-1.5 text-muted">
                  <span className="size-2.5 rounded-full" style={{ background: s.color }} /> {s.name} ({s.value})
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-[13px] text-muted">No inventory data in this export.</p>
        )}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <Stat k="Lowest" v={ps.min != null ? `$${ps.min}` : "—"} />
          <Stat k="Average" v={ps.avg != null ? `$${ps.avg}` : "—"} />
          <Stat k="Highest" v={ps.max != null ? `$${ps.max}` : "—"} />
        </div>
        {ps.missing ? (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#fbf0d9] px-2.5 py-1.5 text-[12px] font-medium text-[#a4700a]">
            <AlertTriangle className="size-3.5" /> {ps.missing} product{ps.missing === 1 ? "" : "s"} missing a price
          </p>
        ) : null}
      </motion.div>

      {/* product table */}
      <motion.div variants={item} className="col-span-12 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
          <h3 className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">Product-by-product audit</h3>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-faint">
              {d.total_products > d.products.length ? `worst ${d.products.length} of ${d.total_products}` : "worst first"}
            </span>
            <button
              onClick={() => exportAuditCsv(d)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark"
            >
              <FileDown className="size-3.5" /> Export CSV
            </button>
          </div>
        </div>
        <div className="divide-y divide-line">
          {d.products.map((p) => (
            <ProductRow key={p.handle} p={p} onResearch={onResearch} />
          ))}
        </div>
      </motion.div>

      {/* methodology — what the audit checks */}
      <motion.section variants={item} className="col-span-12 rounded-2xl border border-line bg-surface-2/60 p-5">
        <h2 className="font-[family-name:var(--font-sora)] text-[15px] font-bold text-ink">
          What the audit checks
        </h2>
        <p className="mt-1 max-w-[80ch] text-[12.5px] text-muted">
          Every product is scored 0–100 on four pillars that drive conversions. The verdict —
          <b className="text-[#16843c]"> Keep</b>, <b className="text-[#a4700a]">Fix</b> or <b className="text-[#c0372e]">Drop</b> —
          comes from the score plus hard blockers like zero stock.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Pillar c="#2563eb" t="Listing quality" d="Title length, description depth, image count. Thin listings lose the click." />
          <Pillar c="#7c3aed" t="SEO readiness" d="SEO title & meta description present and sized — how findable the product is in search." />
          <Pillar c="#d97706" t="Pricing signals" d="Price set, compare-at discounts sane, no missing prices that break the page." />
          <Pillar c="#059669" t="Availability" d="In stock and buyable. Live-but-out-of-stock pages waste traffic and ad spend." />
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line pt-4 text-[12px] sm:grid-cols-2 lg:grid-cols-3">
          <GlossItem k="Listing score" v="0–100 quality of a single product page (title, copy, images, SEO)." />
          <GlossItem k="Store health" v="Catalog-wide blend of average listing score and in-stock coverage." />
          <GlossItem k="Keep / Fix / Drop" v="Keep = good, Fix = worth saving, Drop = low value or unsellable." />
          <GlossItem k="Compare-at price" v="The strike-through original — signals a genuine discount when set." />
          <GlossItem k="Out of stock" v="Published products with zero inventory — unbuyable but still indexed." />
          <GlossItem k="AI rewrite" v="A draft title/description/bullets for Fix & Drop items — no specs invented." />
        </dl>
      </motion.section>
    </motion.div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl bg-surface-2 px-3 py-2.5 text-center">
      <div className="text-[10.5px] font-medium uppercase tracking-wide text-faint">{k}</div>
      <div className="mt-0.5 font-[family-name:var(--font-sora)] text-[17px] font-extrabold text-ink">{v}</div>
    </div>
  );
}

function Pillar({ c, t, d }: { c: string; t: string; d: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <span className="block size-2.5 rounded-full" style={{ background: c }} />
      <h3 className="mt-2.5 text-[13.5px] font-semibold text-ink">{t}</h3>
      <p className="mt-1 text-[12px] leading-relaxed text-muted">{d}</p>
    </div>
  );
}

function GlossItem({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 font-semibold text-ink">{k}:</dt>
      <dd className="text-muted">{v}</dd>
    </div>
  );
}

function ProductRow({ p, onResearch }: { p: ProductAudit; onResearch?: (q: string) => void }) {
  const [open, setOpen] = useState(false);
  const [rw, setRw] = useState<ListingRewrite | null>(null);
  const [rwLoading, setRwLoading] = useState(false);
  const [rwErr, setRwErr] = useState(false);
  const R = REC[p.recommendation];
  const Icon = R.icon;
  const canRewrite = p.recommendation !== "Keep";

  async function doRewrite() {
    setRwLoading(true);
    setRwErr(false);
    setOpen(true);
    try {
      const res = await rewriteListing(p.title, p.description ?? "", p.issues.map((i) => i.message));
      if (res.status === "ok") setRw(res);
      else setRwErr(true);
    } catch {
      setRwErr(true);
    } finally {
      setRwLoading(false);
    }
  }

  return (
    <div className="px-5 py-3.5">
      <div className="flex items-center gap-4">
        <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold ${R.cls}`}>
          <Icon className="size-3.5" /> {p.recommendation}
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-semibold text-ink">{p.title}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-faint">
            <span>{p.price != null ? `$${p.price}` : "no price"}</span>
            <span>{p.inventory != null ? `${p.inventory} in stock` : "stock n/a"}</span>
            <span>{p.images} image{p.images === 1 ? "" : "s"}</span>
            {p.issues.length > 0 && <span>{p.issues.length} issue{p.issues.length === 1 ? "" : "s"}</span>}
          </div>
        </div>
        <div className="hidden w-[150px] shrink-0 sm:block">
          <div className="mb-1 flex justify-between text-[11px] text-faint">
            <span>Listing</span>
            <span className="font-semibold text-muted">{p.listing_score}</span>
          </div>
          <div className="h-2 rounded-full bg-surface-2">
            <div className="h-2 rounded-full" style={{ width: `${p.listing_score}%`, background: R.dot }} />
          </div>
        </div>
        {onResearch && (
          <button
            onClick={() => onResearch(p.title)}
            title="Check public demand for this product"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark"
          >
            <LineChart className="size-3.5" /> Demand
          </button>
        )}
        {canRewrite && (
          <button
            onClick={doRewrite}
            disabled={rwLoading}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-teal px-2.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-teal-dark disabled:opacity-60"
          >
            <Wand2 className="size-3.5" /> {rwLoading ? "Writing…" : rw ? "Rewritten" : "AI rewrite"}
          </button>
        )}
        {p.issues.length > 0 && (
          <button onClick={() => setOpen((o) => !o)} className="shrink-0 rounded-lg border border-line px-2.5 py-1.5 text-[12px] text-muted transition-colors hover:border-teal hover:text-teal-dark">
            {open ? "Hide" : "Why"}
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            {p.issues.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 pl-1">
                {p.issues.map((i, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[12px] text-muted">
                    <AlertTriangle className="size-3 shrink-0 text-watch" /> {i.message}
                  </span>
                ))}
              </div>
            )}

            {rwLoading && (
              <div className="mt-3 h-[120px] animate-pulse rounded-xl bg-slate-200/70" />
            )}
            {rwErr && !rwLoading && (
              <p className="mt-3 rounded-xl border border-[#f3c9c5] bg-[#fbe4e2] px-3 py-2 text-[12.5px] text-[#9b2820]">
                Couldn&apos;t generate a rewrite right now. Please try again.
              </p>
            )}
            {rw && !rwLoading && <RewriteCard rw={rw} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RewriteCard({ rw }: { rw: ListingRewrite }) {
  const [copied, setCopied] = useState(false);
  function copyAll() {
    const text = `${rw.title}\n\n${rw.description}\n\n${rw.bullets.map((b) => `• ${b}`).join("\n")}`;
    navigator.clipboard?.writeText(text).then(
      () => { setCopied(true); setTimeout(() => setCopied(false), 1500); },
      () => {},
    );
  }
  return (
    <div className="mt-3 rounded-xl border border-teal/40 bg-teal-soft/40 p-4">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="grid size-6 place-items-center rounded-md bg-teal text-white">
          <Sparkles className="size-3.5" />
        </span>
        <h4 className="text-[12px] font-bold uppercase tracking-wide text-teal-dark">AI-suggested rewrite</h4>
        {rw.model && <span className="text-[11px] text-faint">· {rw.model}</span>}
        <button onClick={copyAll} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11.5px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark">
          {copied ? <Check className="size-3.5 text-go" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="text-[11px] font-semibold uppercase tracking-wide text-faint">New title</div>
      <p className="mb-2.5 text-[14px] font-semibold text-ink">{rw.title}</p>
      {rw.description && (
        <>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-faint">Description</div>
          <p className="mb-2.5 whitespace-pre-line text-[13px] leading-relaxed text-muted">{rw.description}</p>
        </>
      )}
      {rw.bullets.length > 0 && (
        <>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-faint">Selling points</div>
          <ul className="mt-1 space-y-1">
            {rw.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] text-ink">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-teal" /> {b}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-[11px] text-faint">Draft suggestion — review and add your real specs before publishing. No specs are invented.</p>
    </div>
  );
}

function Tag({ label, n, rec }: { label: string; n: number; rec: keyof typeof REC }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold ${REC[rec].cls}`}>
      {label} · {n}
    </span>
  );
}

function Kpi({ icon: Icon, k, v, sub }: { icon: React.ElementType; k: string; v: string; sub: string }) {
  return (
    <motion.div variants={item} className="col-span-3 rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted">
        <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark">
          <Icon className="size-3.5" />
        </span>
        {k}
      </div>
      <div className="mt-2.5 font-[family-name:var(--font-sora)] text-[25px] font-extrabold text-ink">{v}</div>
      <div className="mt-0.5 text-[12px] text-faint">{sub}</div>
    </motion.div>
  );
}

function HealthRing({ value }: { value: number }) {
  const color = value >= 75 ? "#16a34a" : value >= 50 ? "#e0a106" : "#e0443b";
  return (
    <div className="grid size-[104px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${color} ${value}%, #efeafe 0)` }}>
      <div className="grid size-[82px] place-items-center rounded-full bg-surface">
        <div className="text-center">
          <b className="block font-[family-name:var(--font-sora)] text-[28px] font-extrabold leading-none text-ink">{value}</b>
          <small className="text-[10px] text-faint">/100</small>
        </div>
      </div>
    </div>
  );
}
