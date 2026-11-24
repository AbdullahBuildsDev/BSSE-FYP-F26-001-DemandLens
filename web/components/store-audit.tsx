"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Upload,
  Store,
  Gauge,
  Package,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Wrench,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import * as XLSX from "xlsx";
import { fetchAudit, type StoreAudit, type ProductAudit } from "@/lib/api";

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

export function StoreAudit({ onApi }: { onApi?: (online: boolean) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<StoreAudit | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function runAudit(csv: string, store?: string) {
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetchAudit(csv, store);
      onApi?.(true);
      if (res.status !== "ok") {
        setError(res.message || "Couldn't read that file.");
        setData(null);
      } else {
        setData(res);
      }
    } catch {
      setError("Couldn't reach the DemandLens API. Please try again.");
      onApi?.(false);
    } finally {
      setLoading(false);
    }
  }

  function cleanName(name: string) {
    return name.replace(/\.[^.]+$/, "");
  }

  function mdToCsv(md: string) {
    // Best-effort: turn a markdown pipe-table into CSV (skip separator rows).
    return md
      .split(/\r?\n/)
      .filter((l) => l.includes("|") && !/^\s*\|?[\s:|-]+\|?\s*$/.test(l))
      .map((l) =>
        l
          .replace(/^\s*\|/, "")
          .replace(/\|\s*$/, "")
          .split("|")
          .map((c) => c.trim())
          .join(",")
      )
      .join("\n");
  }

  async function onFile(f: File | undefined | null) {
    if (!f) return;
    setFileName(f.name);
    const ext = (f.name.split(".").pop() || "").toLowerCase();
    try {
      if (ext === "xlsx" || ext === "xls") {
        const buf = await f.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        const sheet = wb.Sheets["Products"] || wb.Sheets[wb.SheetNames[0]];
        runAudit(XLSX.utils.sheet_to_csv(sheet), cleanName(f.name));
      } else if (ext === "pdf" || ext === "doc" || ext === "docx") {
        setData(null);
        setError(
          "PDF and Word aren't structured product exports, so there's nothing reliable to audit. Export your catalog as CSV or Excel (.xlsx) from Shopify, eBay or Walmart and upload that."
        );
      } else {
        const text = await f.text();
        runAudit(ext === "md" ? mdToCsv(text) : text, cleanName(f.name));
      }
    } catch {
      setData(null);
      setError("Couldn't read that file. Try a CSV or Excel (.xlsx) export.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1160px] px-7 py-7">
      <div className="mb-5">
        <h1 className="font-[family-name:var(--font-sora)] text-[23px] font-extrabold text-ink">
          Store Audit
        </h1>
        <p className="mt-1 text-sm text-muted">
          Upload your Shopify product export — get a <em className="text-teal not-italic">Keep / Fix / Drop</em> verdict for every product, with real reasons.
        </p>
      </div>

      {/* how it works — explainer strip */}
      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
        {[
          { n: 1, t: "Upload your catalog", d: "Export products from Shopify as CSV and drop it in." },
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

      {/* upload */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onFile(e.dataTransfer.files?.[0]);
        }}
        className="rounded-2xl border border-dashed border-[#d9d2ef] bg-surface p-7 text-center shadow-[0_1px_2px_rgba(20,18,33,0.05)]"
      >
        <div className="mx-auto mb-3 grid size-12 place-items-center rounded-xl bg-teal-soft text-teal">
          <Upload className="size-6" />
        </div>
        <p className="text-[15px] font-semibold text-ink">Drop your product export here</p>
        <p className="mt-1 text-[13px] text-muted">CSV, Excel (.xlsx), TSV or Markdown — Shopify, eBay or Walmart. We never store your catalog.</p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.tsv,.txt,.md,.xlsx,.xls,text/csv"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={() => fileRef.current?.click()}
            className="rounded-[9px] bg-teal px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-teal-dark"
          >
            Choose file
          </button>
          <button
            onClick={() => {
              setFileName("sample — The AC Outlet");
              runAudit(SAMPLE_CSV, "The AC Outlet");
            }}
            className="rounded-[9px] border border-line bg-surface px-5 py-2.5 text-[14px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal-dark"
          >
            Try a sample store
          </button>
        </div>
        {fileName && <p className="mt-3 text-[12.5px] text-faint">Loaded: {fileName}</p>}
      </div>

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

        {data && !loading && <Report key="report" d={data} />}
      </AnimatePresence>
    </div>
  );
}

function Report({ d }: { d: StoreAudit }) {
  const pie = [
    { name: "Keep", value: d.counts.Keep || 0, color: "#16a34a" },
    { name: "Fix", value: d.counts.Fix || 0, color: "#e0a106" },
    { name: "Drop", value: d.counts.Drop || 0, color: "#e0443b" },
  ].filter((p) => p.value > 0);

  const issues = d.issue_breakdown.slice(0, 7).map((b) => ({ name: b.name, value: b.value }));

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
        <div className="h-[224px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius={58} outerRadius={84} paddingAngle={2} stroke="none">
                {pie.map((p) => (
                  <Cell key={p.name} fill={p.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border: "none", background: "#141221", color: "#fff", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 text-[12px]">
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
        <div className="h-[224px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={issues} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 8 }}>
              <XAxis type="number" hide domain={[0, "dataMax"]} />
              <YAxis type="category" dataKey="name" width={86} tick={{ fill: "#5f5b70", fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: "rgba(124,58,237,0.07)" }} contentStyle={{ borderRadius: 10, border: "none", background: "#141221", color: "#fff", fontSize: 12 }} />
              <Bar dataKey="value" name="Products affected" fill="#7c3aed" radius={[0, 5, 5, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* product table */}
      <motion.div variants={item} className="col-span-12 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(20,18,33,0.05)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h3 className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">Product-by-product audit</h3>
          <span className="text-[12px] text-faint">
            {d.total_products > d.products.length ? `worst ${d.products.length} of ${d.total_products}` : "worst first"}
          </span>
        </div>
        <div className="divide-y divide-line">
          {d.products.map((p) => (
            <ProductRow key={p.handle} p={p} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function ProductRow({ p }: { p: ProductAudit }) {
  const [open, setOpen] = useState(false);
  const R = REC[p.recommendation];
  const Icon = R.icon;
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
        {p.issues.length > 0 && (
          <button onClick={() => setOpen((o) => !o)} className="shrink-0 rounded-lg border border-line px-2.5 py-1.5 text-[12px] text-muted transition-colors hover:border-teal hover:text-teal-dark">
            {open ? "Hide" : "Why"}
          </button>
        )}
      </div>
      {open && p.issues.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2 pl-1">
          {p.issues.map((i, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 text-[12px] text-muted">
              <AlertTriangle className="size-3 shrink-0 text-watch" /> {i.message}
            </span>
          ))}
        </div>
      )}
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
