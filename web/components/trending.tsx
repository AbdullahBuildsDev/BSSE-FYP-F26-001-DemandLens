"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Flame,
  Radar,
  Gauge,
} from "lucide-react";
import { fetchTrending, pingHealth, type TrendingItem, type TrendingResult } from "@/lib/api";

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

  async function load(refresh = false) {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetchTrending(refresh);
      setData(res);
      onApi?.(true);
    } catch {
      setError("Couldn't reach the DemandLens API. Please try again.");
      onApi?.(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    pingHealth().then((ok) => onApi?.(ok));
    load(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const when =
    data?.generated_at &&
    new Date(data.generated_at).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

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
      {data && data.status === "ok" && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-[12.5px] text-faint">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-soft px-3 py-1 font-semibold text-teal-dark">
            <Flame className="size-3.5" /> {data.items.length} rising now
          </span>
          <span>Scanned {data.scanned} niches · Wikipedia pageviews (live)</span>
          {when && <span>· Updated {when}</span>}
        </div>
      )}

      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="load"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-[repeat(auto-fill,minmax(330px,1fr))] gap-4"
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-[228px] animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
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

        {data && !loading && data.status === "ok" && (
          <motion.div
            key="grid"
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
            initial="hidden"
            animate="show"
            className="grid grid-cols-[repeat(auto-fill,minmax(330px,1fr))] gap-4"
          >
            {data.items.map((it, i) => (
              <Card key={it.query} it={it} rank={i + 1} onResearch={onResearch} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-6 text-center text-[12px] text-faint">
        Real public-interest growth only — we never invent a trend. Verify any item with its
        evidence links.
      </p>
    </div>
  );
}

function Card({
  it,
  rank,
  onResearch,
}: {
  it: TrendingItem;
  rank: number;
  onResearch?: (q: string) => void;
}) {
  return (
    <motion.div
      variants={item}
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
          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              stageBadge[it.lifecycle_stage] ?? "bg-surface-2 text-muted"
            }`}
          >
            {it.lifecycle_stage}
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-go/10 px-2.5 py-1 text-[13px] font-extrabold text-go">
          {it.growth_pct > 0 ? "+" : ""}
          {it.growth_pct}%
        </span>
      </div>

      {/* sparkline + score */}
      <div className="mt-4 flex items-center gap-4">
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
          <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#sp)" />
      <polyline
        points={line}
        fill="none"
        stroke="#7c3aed"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
