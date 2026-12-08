"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Flame,
  Radar,
  Gauge,
  Star,
  LayoutGrid,
} from "lucide-react";
import { fetchTrending, pingHealth, type TrendingItem, type TrendingResult } from "@/lib/api";
import { OpportunityQuadrant, ColumnChart, DonutChart, catColor, HUE, type QuadItem } from "./charts";
import { useWatchlist } from "@/lib/watchlist";

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

const stageBadge: Record<string, string> = {
  Emerging: "bg-teal-soft text-teal-dark",
  Growing: "bg-teal-soft text-teal-dark",
  Peaking: "bg-[#fbf0d9] text-[#c9820a]",
};

export function Trending({
  onApi,
  onResearch,
}: {
  onApi?: (online: boolean) => void;
  onResearch?: (q: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TrendingResult | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [cat, setCat] = useState<string | null>(null);
  const [onlyWatch, setOnlyWatch] = useState(false);
  const [watch, toggleWatch] = useWatchlist();

  async function load(refresh = false, soft = false) {
    if (refresh) setRefreshing(true);
    else if (!soft) setLoading(true);
    setError(null);
    try {
      const res = await fetchTrending(refresh);
      setData(res);
      try {
        localStorage.setItem("dl_trending_v1", JSON.stringify(res));
      } catch {}
      onApi?.(true);
    } catch {
      if (!soft) setError("Couldn't reach the DemandLens API. Please try again.");
      onApi?.(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    pingHealth().then((ok) => onApi?.(ok));
    // Show the last result instantly from cache so the engine's cold start
    // never leaves the page on empty skeletons, then refresh in the background.
    let hadCache = false;
    try {
      const raw = localStorage.getItem("dl_trending_v1");
      if (raw) {
        const cached = JSON.parse(raw) as TrendingResult;
        if (cached?.items?.length) {
          setData(cached);
          setLoading(false);
          hadCache = true;
        }
      }
    } catch {}
    load(false, hadCache);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = useMemo(() => {
    if (data?.categories?.length) return data.categories;
    const set = new Set<string>();
    data?.items.forEach((it) => it.category && set.add(it.category));
    return Array.from(set).sort();
  }, [data]);

  const visible = useMemo(() => {
    let rows = data?.items ?? [];
    if (cat) rows = rows.filter((it) => it.category === cat);
    if (onlyWatch) rows = rows.filter((it) => watch.includes(it.query));
    return rows;
  }, [data, cat, onlyWatch, watch]);

  const quadItems: QuadItem[] = useMemo(
    () =>
      visible.map((it) => ({
        name: it.query,
        demand: it.demand_score,
        growth: it.growth_pct,
        opportunity: it.opportunity ?? it.demand_score,
        category: it.category || "Other",
      })),
    [visible],
  );

  // Top movers — real YoY growth, ranked (short labels for the axis).
  const movers = useMemo(() => {
    const top = [...visible].sort((a, b) => b.growth_pct - a.growth_pct).slice(0, 8);
    return {
      labels: top.map((it) => (it.query.length > 14 ? it.query.slice(0, 13) + "…" : it.query)),
      values: top.map((it) => it.growth_pct),
    };
  }, [visible]);

  // Category mix — how many rising niches fall in each category.
  const catMix = useMemo(() => {
    const counts = new Map<string, number>();
    visible.forEach((it) => {
      const c = it.category || "Other";
      counts.set(c, (counts.get(c) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value, color: catColor(name, categories) }));
  }, [visible, categories]);

  const when =
    data?.generated_at &&
    new Date(data.generated_at).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const ok = data && !loading && data.status === "ok";

  return (
    <div className="mx-auto w-full max-w-[1160px] px-7 py-7">
      {/* page head */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-sora)] text-[23px] font-extrabold text-ink">
            Trending
          </h1>
          <p className="mt-1 text-sm text-muted">
            Rising consumer niches <em className="text-teal not-italic">right now</em> — catch a
            product before it saturates. Ranked by real year-over-year growth.
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing || loading}
          className="flex items-center gap-2 rounded-[9px] border border-line bg-surface px-3.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Scanning…" : "Refresh"}
        </button>
      </div>

      {/* meta strip */}
      {ok && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[12.5px] text-faint">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 font-semibold text-teal-dark">
            <Flame className="size-3.5" /> {data!.items.length} rising now
          </span>
          <span>Scanned {data!.scanned} niches · Wikipedia pageviews (live)</span>
          {when && <span>· Updated {when}</span>}
        </div>
      )}

      {/* Opportunity Quadrant */}
      {ok && quadItems.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mb-5 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]"
        >
          <div className="mb-1 flex items-center gap-2">
            <LayoutGrid className="size-4 text-teal" />
            <h2 className="font-[family-name:var(--font-sora)] text-[15px] font-bold text-ink">
              Opportunity map
            </h2>
          </div>
          <p className="mb-3 text-[12.5px] text-muted">
            Top-right = <strong className="text-ink">rising &amp; already in demand</strong> — the
            sweet spot. Bubble size = opportunity score.
          </p>
          <OpportunityQuadrant items={quadItems} categories={categories} height={420} />
          <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2 border-t border-line pt-3 text-[11.5px] text-muted sm:grid-cols-4">
            <QuadHint color={HUE.green} t="Rising + wanted" d="High demand, growing — the sweet spot." />
            <QuadHint color={HUE.blue} t="Established" d="Already in demand, flat growth." />
            <QuadHint color={HUE.amber} t="Early niche" d="Growing fast, demand still small." />
            <QuadHint color={HUE.red} t="Cooling" d="Interest slipping year on year." />
          </div>
        </motion.section>
      )}

      {/* movers + category mix */}
      {ok && visible.length > 0 && (
        <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]"
          >
            <h3 className="mb-1 text-[12.5px] font-semibold uppercase tracking-wide text-muted">
              Top movers — year-over-year growth
            </h3>
            <p className="mb-3 text-[12px] text-faint">
              Fastest-rising niches by real YoY pageview growth{cat ? ` in ${cat}` : ""}.
            </p>
            <ColumnChart labels={movers.labels} values={movers.values} color={HUE.green} suffix="%" height={248} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]"
          >
            <h3 className="mb-1 text-[12.5px] font-semibold uppercase tracking-wide text-muted">
              Where the growth is
            </h3>
            <p className="mb-2 text-[12px] text-faint">Rising niches by category.</p>
            <DonutChart data={catMix} height={212} centerLabel="niches" />
            <div className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11.5px]">
              {catMix.map((c) => (
                <span key={c.name} className="inline-flex items-center gap-1.5 capitalize text-muted">
                  <span className="size-2.5 rounded-full" style={{ background: c.color }} /> {c.name}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* filters */}
      {ok && categories.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <FilterPill active={!cat} onClick={() => setCat(null)} label="All" />
          {categories.map((c) => (
            <FilterPill
              key={c}
              active={cat === c}
              onClick={() => setCat(cat === c ? null : c)}
              label={c}
              dot={catColor(c, categories)}
            />
          ))}
          <button
            onClick={() => setOnlyWatch((v) => !v)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
              onlyWatch
                ? "border-[#c9820a] bg-[#fbf0d9] text-[#c9820a]"
                : "border-line bg-surface text-muted hover:border-teal hover:text-teal-dark"
            }`}
          >
            <Star className={`size-3.5 ${onlyWatch ? "fill-[#c9820a]" : ""}`} />
            Watchlist{watch.length ? ` (${watch.length})` : ""}
          </button>
        </div>
      )}

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p className="mb-3 flex items-center gap-2 text-[12.5px] text-muted">
              <RefreshCw className="size-3.5 animate-spin text-teal" />
              Scanning live public-interest data… the first load can take a few seconds.
            </p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(330px,1fr))] gap-4">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-[228px] animate-pulse rounded-2xl bg-slate-200/70" />
              ))}
            </div>
          </motion.div>
        )}

        {error && !loading && (
          <motion.p
            key="err"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-[#f3c9c5] bg-[#fbe4e2] px-4 py-3.5 text-sm text-[#9b2820]"
          >
            {error}
          </motion.p>
        )}

        {data && !loading && data.status !== "ok" && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-14 text-center text-muted"
          >
            <div className="mx-auto mb-3.5 grid size-[60px] place-items-center rounded-2xl bg-teal-soft text-teal">
              <TrendingUp className="size-7" />
            </div>
            <h2 className="mb-1.5 text-[17px] font-semibold text-ink">No rising niches right now</h2>
            <p className="mx-auto max-w-[420px] text-[13.5px]">
              {data.message ?? "Nothing is trending up at the moment. Check back later."}
            </p>
          </motion.div>
        )}

        {ok && visible.length === 0 && (
          <motion.div
            key="nofilter"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-12 text-center text-[13.5px] text-muted"
          >
            {onlyWatch
              ? "Nothing starred yet — tap the ☆ on a niche to add it to your watchlist."
              : "No niches in this category right now."}
          </motion.div>
        )}

        {ok && visible.length > 0 && (
          <motion.div
            key={`grid-${cat ?? "all"}-${onlyWatch}`}
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
            initial="hidden"
            animate="show"
            className="grid grid-cols-[repeat(auto-fill,minmax(330px,1fr))] gap-4"
          >
            {visible.map((it, i) => (
              <Card
                key={it.query}
                it={it}
                rank={i + 1}
                onResearch={onResearch}
                categories={categories}
                starred={watch.includes(it.query)}
                onStar={() => toggleWatch(it.query)}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* methodology */}
      {ok && (
        <section className="relative mt-6 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-[#faf5ff] via-surface to-[#eef4ff] p-6 sm:p-8">
          {/* soft gradient blobs */}
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.14),transparent_70%)]" />
          <div aria-hidden className="pointer-events-none absolute -bottom-16 -left-10 size-56 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.12),transparent_70%)]" />

          <div className="relative">
            <span className="inline-block bg-gradient-to-r from-[#7c3aed] to-[#2563eb] bg-clip-text text-[11px] font-bold uppercase tracking-[0.14em] text-transparent">
              Methodology
            </span>
            <h2 className="mt-2 font-[family-name:var(--font-sora)] text-[22px] font-extrabold text-ink">
              How we find rising niches
            </h2>
            <p className="mt-1.5 max-w-[80ch] text-[13px] text-muted">
              We don&apos;t guess what&apos;s hot. Each cycle we pull live public-interest data and surface only
              niches whose demand is{" "}
              <em className="bg-gradient-to-r from-[#7c3aed] to-[#2563eb] bg-clip-text font-semibold not-italic text-transparent">
                accelerating
              </em>{" "}
              — nothing is hand-picked.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <MethodStep n={1} grad="from-[#7c3aed] to-[#4c2fb3]" t="Scan the universe" d="A broad seed list of consumer niches is checked against Wikipedia pageviews (keyless, free, global)." />
              <MethodStep n={2} grad="from-[#2563eb] to-[#0891b2]" t="Measure YoY growth" d="Trailing 12 months vs the prior 12. A rising curve — not raw volume — is what flags a mover." />
              <MethodStep n={3} grad="from-[#059669] to-[#0891b2]" t="Score the opportunity" d="Growth is blended with current demand level and consistency into a 0–100 opportunity score." />
              <MethodStep n={4} grad="from-[#d97706] to-[#ea580c]" t="Rank & verify" d="Only niches clearing the growth floor appear, each with evidence links you can open and check." />
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-line/80 pt-5 text-[12px] sm:grid-cols-2 lg:grid-cols-3">
              <GlossItem c="#7c3aed" k="YoY growth" v="Change in interest vs the same period last year — strips out seasonality." />
              <GlossItem c="#2563eb" k="Demand score" v="How much attention a niche gets right now, 0–100 (volume-based)." />
              <GlossItem c="#0891b2" k="Opportunity score" v="Growth × current demand × consistency — rewards rising and already-wanted." />
              <GlossItem c="#059669" k="Lifecycle stage" v="Emerging → Growing → Peaking — where the niche sits on its curve." />
              <GlossItem c="#d97706" k="Saturation" v="When demand plateaus or dips after a peak — late to enter." />
              <GlossItem c="#db2777" k="Sparkline" v="The mini 12-month interest curve on each card." />
            </dl>
          </div>
        </section>
      )}

      <p className="mt-6 text-center text-[12px] text-faint">
        Real public-interest growth only — we never invent a trend. Verify any item with its
        evidence links.
      </p>
    </div>
  );
}

function MethodStep({ n, t, d, grad }: { n: number; t: string; d: string; grad: string }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,27,45,0.05)] transition-shadow hover:shadow-[0_10px_30px_rgba(15,27,45,0.08)]">
      <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${grad}`} />
      <span className={`grid size-8 place-items-center rounded-lg bg-gradient-to-br ${grad} text-[13px] font-bold text-white shadow-sm`}>
        {n}
      </span>
      <h3 className="mt-3 text-[13.5px] font-semibold text-ink">{t}</h3>
      <p className="mt-1 text-[12px] leading-relaxed text-muted">{d}</p>
    </div>
  );
}

function GlossItem({ k, v, c }: { k: string; v: string; c: string }) {
  return (
    <div className="flex gap-2">
      <span className="mt-[5px] size-2.5 shrink-0 rounded-full" style={{ background: c }} />
      <span>
        <dt className="inline font-semibold text-ink">{k}:</dt>{" "}
        <dd className="inline text-muted">{v}</dd>
      </span>
    </div>
  );
}

function QuadHint({ color, t, d }: { color: string; t: string; d: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-[3px] size-2.5 shrink-0 rounded-full" style={{ background: color }} />
      <span>
        <b className="text-ink">{t}</b> — {d}
      </span>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
  dot,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  dot?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold capitalize transition-colors ${
        active
          ? "border-teal bg-teal-soft text-teal-dark"
          : "border-line bg-surface text-muted hover:border-teal hover:text-teal-dark"
      }`}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
      {label}
    </button>
  );
}

function Card({
  it,
  rank,
  onResearch,
  categories,
  starred,
  onStar,
}: {
  it: TrendingItem;
  rank: number;
  onResearch?: (q: string) => void;
  categories: string[];
  starred: boolean;
  onStar: () => void;
}) {
  return (
    <motion.div
      variants={item}
      layout
      className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)] transition-shadow hover:shadow-[0_10px_30px_rgba(15,27,45,0.08)]"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy text-[13px] font-bold text-white">
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-[family-name:var(--font-sora)] text-[16.5px] font-bold capitalize text-ink">
            {it.query}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                stageBadge[it.lifecycle_stage] ?? "bg-surface-2 text-muted"
              }`}
            >
              {it.lifecycle_stage}
            </span>
            {it.category && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium capitalize text-faint">
                <span
                  className="size-2 rounded-full"
                  style={{ background: catColor(it.category, categories) }}
                />
                {it.category}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onStar}
          aria-label={starred ? "Remove from watchlist" : "Add to watchlist"}
          className={`shrink-0 rounded-lg p-1.5 transition-colors ${
            starred ? "text-[#c9820a]" : "text-faint hover:text-[#c9820a]"
          }`}
        >
          <Star className={`size-[18px] ${starred ? "fill-[#c9820a]" : ""}`} />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-end">
        <span className="rounded-full bg-go/10 px-2.5 py-1 text-[13px] font-extrabold text-go">
          {it.growth_pct > 0 ? "+" : ""}
          {it.growth_pct}% YoY
        </span>
      </div>

      {/* sparkline + score */}
      <div className="mt-3 flex items-center gap-4">
        <Sparkline values={it.sparkline} />
        <div className="shrink-0 text-right">
          <div className="flex items-center justify-end gap-1 text-[10.5px] font-medium uppercase tracking-wide text-faint">
            <Gauge className="size-3" /> Score
          </div>
          <div className="font-[family-name:var(--font-sora)] text-[22px] font-extrabold leading-tight text-ink">
            {it.demand_score}
          </div>
        </div>
      </div>

      <p className="mt-3 text-[12.5px] text-muted">{it.why}</p>

      {/* evidence */}
      {it.evidence?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {it.evidence.map((e) => (
            <a
              key={e.source}
              href={e.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] text-muted transition-colors hover:border-teal hover:bg-teal-soft hover:text-teal-dark"
            >
              {e.source}
              <ArrowUpRight className="size-3" />
            </a>
          ))}
        </div>
      )}

      <button
        onClick={() => onResearch?.(it.query)}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-[10px] bg-teal px-4 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-teal-dark"
      >
        <Radar className="size-4" />
        Run Demand Research
      </button>
    </motion.div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const w = 160;
  const h = 44;
  if (!values || values.length < 2) {
    return <div className="h-[44px] flex-1 rounded-md bg-surface-2" />;
  }
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const step = w / (values.length - 1);
  const pts = values.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / span) * (h - 6) - 3;
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-[44px] flex-1">
      <defs>
        <linearGradient id={`sp`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#059669" stopOpacity={0.24} />
          <stop offset="100%" stopColor="#059669" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#sp)" />
      <polyline
        points={line}
        fill="none"
        stroke="#059669"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
