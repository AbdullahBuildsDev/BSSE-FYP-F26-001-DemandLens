"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Search, ArrowUpRight, Gauge, Activity, TrendingUp, Percent, Sparkles, Target, Users, Clock, AlertTriangle } from "lucide-react";
import { fetchDemand, pingHealth, LIFECYCLE, type DemandResult } from "@/lib/api";

const EXAMPLES = ["ergonomic office chair", "fidget spinner", "wireless headphones", "LED strip lights"];

const verdictBg: Record<string, string> = {
  GO: "from-teal to-[#6d28d9]",
  WATCH: "from-[#c9820a] to-[#9c6608]",
  AVOID: "from-[#d1453b] to-[#a6332b]",
};
const confBadge: Record<string, string> = {
  high: "bg-teal-soft text-teal-dark",
  medium: "bg-[#fbf0d9] text-[#c9820a]",
  low: "bg-[#fbe4e2] text-[#d1453b]",
};

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

export function DemandResearch({
  onApi,
  seed,
}: {
  onApi?: (online: boolean) => void;
  seed?: { q: string; n: number } | null;
}) {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DemandResult | null>(null);

  useEffect(() => {
    pingHealth().then((ok) => onApi?.(ok));
  }, [onApi]);

  // run a term handed in from another view (e.g. Trending's "Run Demand Research")
  useEffect(() => {
    if (seed?.q) {
      setQ(seed.q);
      analyze(seed.q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed?.n]);

  async function analyze(query: string) {
    const term = query.trim();
    if (term.length < 2) return;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetchDemand(term);
      setData(res);
      onApi?.(true);
    } catch {
      setError("Couldn't reach the DemandLens API. Please try again.");
      onApi?.(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1160px] px-7 py-7">
      {/* page head */}
      <div className="mb-5">
        <h1 className="font-[family-name:var(--font-sora)] text-[23px] font-extrabold text-ink">
          Demand Research
        </h1>
        <p className="mt-1 text-sm text-muted">
          Check a product&apos;s demand <em className="text-teal not-italic">before</em> you spend — with evidence.
        </p>
      </div>

      {/* search */}
      <div className="rounded-2xl border border-line bg-surface p-[18px] shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            analyze(q);
          }}
          className="flex items-center gap-2.5 rounded-[11px] border border-line bg-surface-2 py-1 pl-3.5 pr-1 focus-within:border-teal focus-within:bg-white focus-within:shadow-[0_0_0_4px_var(--color-teal-soft)]"
        >
          <Search className="size-[18px] text-faint" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Enter a product or niche — e.g. ergonomic office chair"
            className="h-11 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-[9px] bg-teal px-6 py-2.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-teal-dark disabled:opacity-60"
          >
            {loading ? "Analyzing…" : "Analyze demand"}
          </button>
        </form>
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[13px] text-muted">
          <span>Try:</span>
          {EXAMPLES.map((e) => (
            <button
              key={e}
              onClick={() => {
                setQ(e);
                analyze(e);
              }}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] transition-colors hover:border-teal hover:bg-teal-soft hover:text-teal-dark"
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* states */}
      <AnimatePresence mode="wait">
        {!data && !loading && !error && (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-14 text-center text-muted"
          >
            <div className="mx-auto mb-3.5 grid size-[60px] place-items-center rounded-2xl bg-teal-soft text-teal">
              <Gauge className="size-7" />
            </div>
            <h2 className="mb-1.5 text-[17px] font-semibold text-ink">No product analyzed yet</h2>
            <p className="mx-auto max-w-[420px] text-[13.5px]">
              Enter a product or niche above and hit <b>Analyze demand</b> to build a report.
            </p>
          </motion.div>
        )}

        {loading && (
          <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 grid grid-cols-12 gap-4">
            <div className="col-span-12 h-[132px] animate-pulse rounded-2xl bg-slate-200/70" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="col-span-3 h-[100px] animate-pulse rounded-2xl bg-slate-200/70" />
            ))}
            <div className="col-span-8 h-[300px] animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="col-span-4 h-[300px] animate-pulse rounded-2xl bg-slate-200/70" />
          </motion.div>
        )}

        {error && (
          <motion.p key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 rounded-xl border border-[#f3c9c5] bg-[#fbe4e2] px-4 py-3.5 text-sm text-[#9b2820]">
            {error}
          </motion.p>
        )}

        {data && !loading &&
          (data.status === "insufficient_data" || data.demand_score == null ? (
            <NoSignal key="nosignal" d={data} />
          ) : (
            <Report key="report" d={data} />
          ))}
      </AnimatePresence>
    </div>
  );
}

function NoSignal({ d }: { d: DemandResult }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-5 rounded-2xl border border-line bg-surface p-6 shadow-[0_1px_2px_rgba(15,27,45,0.05)]"
    >
      <div className="flex items-start gap-4">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#fbf0d9] text-[#c9820a]">
          <Search className="size-6" />
        </div>
        <div className="min-w-0">
          <h2 className="text-[17px] font-semibold text-ink">Not enough public signal</h2>
          <p className="mt-1 max-w-[70ch] text-[13.5px] text-muted">
            {d.message ??
              "No reliable public demand signal for this exact term. Try a broader keyword (the product category) instead of a full model name."}
          </p>
          <p className="mt-2 text-[12.5px] text-faint">
            No score is shown because no real data was found — we never show a made-up number.
          </p>
        </div>
      </div>

      {d.evidence?.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-wide text-muted">
            Check it yourself
          </h3>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
            {d.evidence.map((e) => (
              <a
                key={e.source}
                href={e.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 rounded-xl border border-line p-3.5 transition-all hover:-translate-y-0.5 hover:border-teal hover:bg-teal-soft"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 font-bold text-teal-dark">
                  {e.source[0]}
                </span>
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-semibold">{e.source}</span>
                  <span className="block truncate text-[12px] text-muted">{e.label}</span>
                </span>
                <ArrowUpRight className="ml-auto size-4 text-faint group-hover:text-teal" />
              </a>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function Report({ d }: { d: DemandResult }) {
  const stageIdx = LIFECYCLE.indexOf(d.lifecycle_stage);
  const labels =
    d.month_labels && d.month_labels.length === d.interest_series.length
      ? d.month_labels
      : d.interest_series.map((_, i) => `M${i + 1}`);
  const trend = d.interest_series.map((v, i) => ({ m: labels[i], v }));

  const MONTHS3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hasYoY = (d.yoy_this?.length ?? 0) === 12 && (d.yoy_last?.length ?? 0) === 12;
  const yoyLabels = labels.slice(-12).map((l) => l.split(" ")[0]);
  const yoy = hasYoY
    ? d.yoy_this!.map((v, i) => ({ m: yoyLabels[i] ?? `M${i + 1}`, cur: v, prev: d.yoy_last![i] }))
    : [];

  const season = (d.seasonality ?? []).map((v, i) => ({ m: MONTHS3[i], v }));
  const hasSeason = season.some((s) => s.v > 0);
  const bestIdx = hasSeason
    ? season.reduce((bi, cur, i, arr) => (cur.v > arr[bi].v ? i : bi), 0)
    : -1;

  const sb = Object.fromEntries(d.signal_breakdown.map((b) => [b.name, b.value]));
  const seasVals = season.map((s) => s.v);
  const seasLift = seasVals.length ? Math.min(100, (Math.max(...seasVals) - Math.min(...seasVals)) * 2) : 0;
  const radar = [
    { k: "Interest", v: sb["Interest level"] ?? d.demand_score },
    { k: "Momentum", v: sb["12-mo momentum"] ?? 50 },
    { k: "Consistency", v: sb["Consistency"] ?? 50 },
    { k: "Seasonal lift", v: seasLift },
    { k: "Longevity", v: Math.min(100, Math.round((d.interest_series.length / 48) * 100)) },
  ];

  const src =
    d.data_source === "wikipedia_interest" ? "Wikipedia pageviews (live)" : d.data_source;

  return (
    <motion.div
      variants={{ show: { transition: { staggerChildren: 0.07 } } }}
      initial="hidden"
      animate="show"
      className="mt-5 grid grid-cols-12 gap-4"
    >
      {/* verdict hero */}
      <motion.div
        variants={item}
        className={`col-span-12 flex items-center gap-6 rounded-2xl bg-gradient-to-br ${verdictBg[d.verdict]} p-6 text-white shadow-[0_10px_30px_rgba(15,27,45,0.08)]`}
      >
        <Ring value={d.demand_score} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-[family-name:var(--font-sora)] text-[22px] font-bold">{d.query}</span>
            <span className="rounded-full bg-white/20 px-3.5 py-1.5 text-xs font-extrabold tracking-wide">{d.verdict}</span>
            <span className="rounded-full bg-white/[0.16] px-2.5 py-1 text-[12.5px] font-bold">
              {d.growth_rate_pct > 0 ? "+" : ""}
              {d.growth_rate_pct}% YoY
            </span>
          </div>
          <p className="mt-2 max-w-[70ch] text-[13.5px]/[1.5] opacity-95">{d.reasoning}</p>
        </div>
      </motion.div>

      {/* AI analyst */}
      {d.ai_insight && (d.ai_insight.recommendation || d.ai_insight.headline) && (
        <motion.div variants={item} className="col-span-12 rounded-2xl border border-teal/40 bg-teal-soft/50 p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
          <div className="mb-2 flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-teal text-white">
              <Sparkles className="size-3.5" />
            </span>
            <h3 className="text-[12.5px] font-bold uppercase tracking-wide text-teal-dark">AI Analyst</h3>
            {d.ai_insight.model && <span className="text-[11px] text-faint">· {d.ai_insight.model}</span>}
          </div>
          {d.ai_insight.headline && <p className="mb-1.5 text-[15.5px] font-semibold text-ink">{d.ai_insight.headline}</p>}
          {d.ai_insight.recommendation && (
            <p className="max-w-[82ch] text-[13.5px]/[1.55] text-muted">{d.ai_insight.recommendation}</p>
          )}
          <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
            {d.ai_insight.buyer && <AiBit icon={Users} k="Buyer" v={d.ai_insight.buyer} />}
            {d.ai_insight.angle && <AiBit icon={Target} k="Best angle" v={d.ai_insight.angle} />}
            {d.ai_insight.best_time && <AiBit icon={Clock} k="Best time" v={d.ai_insight.best_time} />}
          </div>
          {d.ai_insight.risks && d.ai_insight.risks.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {d.ai_insight.risks.map((r, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-[#f3c9c5] bg-[#fbe4e2] px-2.5 py-1 text-[12px] text-[#9b2820]">
                  <AlertTriangle className="size-3 shrink-0" /> {r}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* KPI tiles */}
      <Kpi icon={Gauge} k="Demand score" v={`${d.demand_score}`} sub="/100 · weighted" />
      <Kpi icon={Activity} k="Lifecycle" v={d.lifecycle_stage} sub="48-mo trend" />
      <Kpi icon={TrendingUp} k="Trend" v={d.trend_direction} sub="interest direction" />
      <Kpi icon={Percent} k="YoY growth" v={`${d.growth_rate_pct > 0 ? "+" : ""}${d.growth_rate_pct}%`} sub="vs last year" accent={d.growth_rate_pct >= 0} />

      {/* chart — 24-month interest trend */}
      <motion.div variants={item} className="col-span-8 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-3.5 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Public interest — last {d.interest_series.length} months</h3>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.26} />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#eef2f7" />
              <XAxis dataKey="m" tick={{ fill: "#93a1b5", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={28} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: "#93a1b5", fontSize: 12 }} axisLine={false} tickLine={false} width={34} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: "none", background: "#0f172a", color: "#fff", fontSize: 12 }}
                labelStyle={{ color: "#93a1b5" }}
              />
              <Area type="monotone" dataKey="v" name="Interest" stroke="#7c3aed" strokeWidth={2.5} fill="url(#g)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* signal profile (radar — all angles at once) */}
      <motion.div variants={item} className="col-span-4 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-2 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Signal profile</h3>
        <div className="h-[244px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radar} outerRadius="72%">
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="k" tick={{ fill: "#64748b", fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Score" dataKey="v" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.25} strokeWidth={2} />
              <Tooltip contentStyle={{ borderRadius: 10, border: "none", background: "#0f172a", color: "#fff", fontSize: 12 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* year over year */}
      <motion.div variants={item} className="col-span-6 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-3.5 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Year over year</h3>
        {hasYoY ? (
          <div className="h-[216px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={yoy} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#eef2f7" />
                <XAxis dataKey="m" tick={{ fill: "#93a1b5", fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={10} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: "#93a1b5", fontSize: 12 }} axisLine={false} tickLine={false} width={34} />
                <Tooltip contentStyle={{ borderRadius: 10, border: "none", background: "#0f172a", color: "#fff", fontSize: 12 }} labelStyle={{ color: "#93a1b5" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="prev" name="Last year" stroke="#94a3b8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="cur" name="This year" stroke="#7c3aed" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="grid h-[216px] place-items-center text-center text-[13px] text-muted">
            <p className="max-w-[34ch]">Not enough history yet for a year-over-year view (needs ~24 months of data).</p>
          </div>
        )}
      </motion.div>

      {/* seasonality */}
      <motion.div variants={item} className="col-span-6 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-1 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Seasonality — best months</h3>
        <p className="mb-2.5 text-[12px] text-faint">
          {bestIdx >= 0 ? `Interest usually peaks around ${MONTHS3[bestIdx]}.` : "Average interest by calendar month."}
        </p>
        <div className="h-[186px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={season} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#eef2f7" />
              <XAxis dataKey="m" tick={{ fill: "#93a1b5", fontSize: 10 }} axisLine={false} tickLine={false} interval={0} />
              <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={{ fill: "#93a1b5", fontSize: 12 }} axisLine={false} tickLine={false} width={34} />
              <Tooltip cursor={{ fill: "rgba(124,58,237,0.07)" }} contentStyle={{ borderRadius: 10, border: "none", background: "#0f172a", color: "#fff", fontSize: 12 }} labelStyle={{ color: "#93a1b5" }} />
              <Bar dataKey="v" name="Interest" radius={[4, 4, 0, 0]}>
                {season.map((_, i) => (
                  <Cell key={i} fill={i === bestIdx ? "#7c3aed" : "#cbd5e1"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* lifecycle track */}
      <motion.div variants={item} className="col-span-7 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-4 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Lifecycle stage</h3>
        <div className="flex gap-2">
          {LIFECYCLE.map((s, i) => (
            <div key={s} className="flex-1 text-center">
              <div className={`mb-2 h-2 rounded-full ${i === stageIdx ? "bg-teal" : i < stageIdx ? "bg-teal-soft" : "bg-surface-2"}`} />
              <div className={`text-[11.5px] ${i === stageIdx ? "font-bold text-teal-dark" : "text-faint"}`}>{s}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* confidence */}
      <motion.div variants={item} className="col-span-5 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-4 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Confidence</h3>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3.5 py-1.5 text-[13px] font-extrabold capitalize ${confBadge[d.confidence]}`}>
            {d.confidence}
          </span>
          <span className="text-[12.5px] text-muted">data source: {src}</span>
        </div>
        {d.matched_topic && (
          <p className="mt-3 text-[12.5px] text-muted">
            Live public-interest signal (Wikipedia: &quot;{d.matched_topic}&quot;).
          </p>
        )}
      </motion.div>

      {/* evidence */}
      <motion.div variants={item} className="col-span-12 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-3.5 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Evidence — check it yourself</h3>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
          {d.evidence.map((e) => (
            <a
              key={e.source}
              href={e.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 rounded-xl border border-line p-3.5 transition-all hover:-translate-y-0.5 hover:border-teal hover:bg-teal-soft"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 font-bold text-teal-dark">
                {e.source[0]}
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold">{e.source}</span>
                <span className="block truncate text-[12px] text-muted">{e.label}</span>
              </span>
              <ArrowUpRight className="ml-auto size-4 text-faint group-hover:text-teal" />
            </a>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Kpi({
  icon: Icon,
  k,
  v,
  sub,
  accent,
}: {
  icon: React.ElementType;
  k: string;
  v: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <motion.div variants={item} className="col-span-3 rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted">
        <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark">
          <Icon className="size-3.5" />
        </span>
        {k}
      </div>
      <div className={`mt-2.5 font-[family-name:var(--font-sora)] text-[25px] font-extrabold ${accent === undefined ? "" : accent ? "text-go" : "text-avoid"}`}>
        {v}
      </div>
      <div className="mt-0.5 text-[12px] text-faint">{sub}</div>
    </motion.div>
  );
}

function AiBit({ icon: Icon, k, v }: { icon: React.ElementType; k: string; v: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-teal-soft text-teal-dark">
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-faint">{k}</div>
        <div className="text-[13px] text-ink">{v}</div>
      </div>
    </div>
  );
}

function Ring({ value }: { value: number }) {
  return (
    <div
      className="grid size-[104px] shrink-0 place-items-center rounded-full"
      style={{ background: `conic-gradient(#fff ${value}%, rgba(255,255,255,0.22) 0)` }}
    >
      <div className="grid size-20 place-items-center rounded-full bg-black/[0.14]">
        <div className="text-center">
          <b className="block font-[family-name:var(--font-sora)] text-[30px] font-extrabold leading-none">{value}</b>
          <small className="text-[10px] opacity-80">/100</small>
        </div>
      </div>
    </div>
  );
}
