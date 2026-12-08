"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { Search, ArrowUpRight, Gauge, Activity, TrendingUp, Percent, Sparkles, Target, Users, Clock, AlertTriangle, Compass, GitCompare, FileDown, X, Trophy, Star } from "lucide-react";
import { fetchDemand, pingHealth, LIFECYCLE, type DemandResult } from "@/lib/api";
import { DemandGauge, TrendArea, YoYChart, SeasonHeatmap, SignalRadar, CountUp } from "./charts";
import { useWatchlist } from "@/lib/watchlist";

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

// Turns the lifecycle stage + verdict into a plain "should I actually try this?"
// answer. Key point: Saturated ≠ "no" — it means proven demand, just crowded.
type TryTone = "go" | "watch" | "avoid";
function getTryGuidance(d: DemandResult): { tone: TryTone; label: string; why: string } {
  const stage = (d.lifecycle_stage || "").toLowerCase();
  const yoy = typeof d.yoy_growth_pct === "number" ? d.yoy_growth_pct : null;
  const rising = yoy !== null && yoy > 2;
  const falling = yoy !== null && yoy < -5;

  if (stage === "emerging") {
    return rising
      ? { tone: "go", label: "Worth a small test", why: "Early market — low competition and interest is climbing. Good time to test with a small stock before others pile in." }
      : { tone: "watch", label: "Test carefully", why: "Demand is still unproven at this early stage. Start with a tiny order to see if real buyers show up before you commit." };
  }
  if (stage === "growing") {
    return { tone: "go", label: "Good time to enter", why: "This is the sweet spot — demand is rising and competition is still moderate. Entering now rides the growth instead of fighting a crowded market." };
  }
  if (stage === "peaking") {
    return { tone: rising ? "go" : "watch", label: rising ? "Move fast" : "Enter with an angle", why: "Demand is hot right now but the market is filling up quickly. You can sell well — move fast and differentiate (bundle, price, better listings) before it crowds out." };
  }
  if (stage === "declining") {
    return falling
      ? { tone: "avoid", label: "Better to skip", why: "Interest is clearly fading year over year. People still buy, but the trend is downward — enter only if you have a strong unique angle, otherwise look at a rising niche." }
      : { tone: "watch", label: "Only with an angle", why: "The niche is cooling. There's still demand, but you'd be entering a shrinking market — worth it only with a clear differentiator." };
  }
  if (stage === "saturated") {
    return {
      tone: "watch",
      label: "Yes — but you must stand out",
      why: "Saturated does NOT mean don't try. It means demand is proven and people are actively buying — that's a good sign. The catch is competition is high, so you only win with an edge: better price, a bundle, a specific audience, or stronger branding. Generic listings get buried; a differentiated one still sells.",
    };
  }
  // Fallback: lean on the overall verdict.
  const byVerdict: Record<string, { tone: TryTone; label: string; why: string }> = {
    GO: { tone: "go", label: "Worth trying", why: "Signals are strong overall — demand is healthy enough to justify entering." },
    WATCH: { tone: "watch", label: "Test small first", why: "Mixed signals — worth a small, low-risk test before committing real budget." },
    AVOID: { tone: "avoid", label: "Better to hold off", why: "Signals are weak or fading — your money is likely better spent on a rising niche." },
  };
  return byVerdict[d.verdict] ?? byVerdict.WATCH;
}

const tryToneCls: Record<TryTone, string> = {
  go: "bg-go/10 text-go",
  watch: "bg-[#fbf0d9] text-[#c9820a]",
  avoid: "bg-avoid/10 text-avoid",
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

  // Compare mode — a second niche shown side-by-side for decision-making.
  const [cmpOpen, setCmpOpen] = useState(false);
  const [cmpQ, setCmpQ] = useState("");
  const [cmpLoading, setCmpLoading] = useState(false);
  const [cmpData, setCmpData] = useState<DemandResult | null>(null);

  useEffect(() => {
    pingHealth().then((ok) => onApi?.(ok));
  }, [onApi]);

  async function analyzeCompare(query: string) {
    const term = query.trim();
    if (term.length < 2) return;
    setCmpLoading(true);
    setCmpData(null);
    try {
      setCmpData(await fetchDemand(term));
    } catch {
      /* keep the primary report; compare just stays empty */
    } finally {
      setCmpLoading(false);
    }
  }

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
    setCmpOpen(false);
    setCmpData(null);
    setCmpQ("");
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
            <NoSignal key="nosignal" d={data} onPick={(t) => { setQ(t); analyze(t); }} />
          ) : (
            <Report
              key="report"
              d={data}
              onPick={(t) => { setQ(t); analyze(t); }}
              onExport={() => window.print()}
              compareBar={
                <CompareBar
                  open={cmpOpen}
                  q={cmpQ}
                  setQ={setCmpQ}
                  loading={cmpLoading}
                  hasData={!!cmpData}
                  onOpen={() => setCmpOpen(true)}
                  onRun={() => analyzeCompare(cmpQ)}
                  onClose={() => { setCmpOpen(false); setCmpData(null); setCmpQ(""); }}
                />
              }
              compareStrip={cmpData ? <CompareStrip a={data} b={cmpData} /> : cmpLoading ? <CompareSkeleton /> : null}
            />
          ))}
      </AnimatePresence>
    </div>
  );
}

function NoSignal({ d, onPick }: { d: DemandResult; onPick: (t: string) => void }) {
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
          {d.related_terms && d.related_terms.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-muted">
                <Compass className="size-3.5 text-teal" /> Try a related niche instead:
              </div>
              <div className="flex flex-wrap gap-2">
                {d.related_terms.map((t) => (
                  <button
                    key={t}
                    onClick={() => onPick(t)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] capitalize text-muted transition-colors hover:border-teal hover:bg-teal-soft hover:text-teal-dark"
                  >
                    {t}
                    <ArrowUpRight className="size-3" />
                  </button>
                ))}
              </div>
            </div>
          )}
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

function Report({
  d,
  onPick,
  onExport,
  compareBar,
  compareStrip,
}: {
  d: DemandResult;
  onPick: (t: string) => void;
  onExport: () => void;
  compareBar: React.ReactNode;
  compareStrip: React.ReactNode;
}) {
  const [watch, toggleWatch] = useWatchlist();
  const watched = watch.includes(d.query);
  const stageIdx = LIFECYCLE.indexOf(d.lifecycle_stage);
  const labels =
    d.month_labels && d.month_labels.length === d.interest_series.length
      ? d.month_labels
      : d.interest_series.map((_, i) => `M${i + 1}`);

  const MONTHS3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const hasYoY = (d.yoy_this?.length ?? 0) === 12 && (d.yoy_last?.length ?? 0) === 12;
  const yoyLabels = labels.slice(-12).map((l) => l.split(" ")[0]);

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
      id="dl-report"
      variants={{ show: { transition: { staggerChildren: 0.07 } } }}
      initial="hidden"
      animate="show"
      className="dl-report mt-5 grid grid-cols-12 gap-4"
    >
      {/* print isolation — only the report prints to PDF */}
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #dl-report, #dl-report * { visibility: visible !important; }
          #dl-report { position: absolute; left: 0; top: 0; width: 100%; margin: 0; padding: 16px; }
          .dl-noprint { display: none !important; }
        }
      `}</style>

      {/* toolbar: compare + export (hidden in print) */}
      <motion.div variants={item} className="dl-noprint col-span-12 flex flex-wrap items-center justify-end gap-2">
        {compareBar}
        <button
          onClick={() => toggleWatch(d.query)}
          className={`inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
            watched
              ? "border-[#c9820a] bg-[#fbf0d9] text-[#c9820a]"
              : "border-line bg-surface text-muted hover:border-teal hover:text-teal-dark"
          }`}
        >
          <Star className={`size-4 ${watched ? "fill-[#c9820a]" : ""}`} /> {watched ? "Watching" : "Watch"}
        </button>
        <button
          onClick={onExport}
          className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark"
        >
          <FileDown className="size-4" /> Export PDF
        </button>
      </motion.div>

      {compareStrip}

      {/* verdict hero */}
      <motion.div
        variants={item}
        className={`col-span-12 flex items-center gap-6 rounded-2xl bg-gradient-to-br ${verdictBg[d.verdict]} p-6 text-white shadow-[0_10px_30px_rgba(15,27,45,0.08)]`}
      >
        <div className="w-[128px] shrink-0">
          <DemandGauge value={d.demand_score} verdict={d.verdict} onDark height={128} />
        </div>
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
      <Kpi icon={Gauge} k="Demand score" v={<CountUp value={d.demand_score} />} sub="/100 · weighted" />
      <Kpi icon={Activity} k="Lifecycle" v={d.lifecycle_stage} sub="48-mo trend" />
      <Kpi icon={TrendingUp} k="Trend" v={d.trend_direction} sub="interest direction" />
      <Kpi
        icon={Percent}
        k="YoY growth"
        v={
          <span className="inline-flex items-center gap-1">
            {d.growth_rate_pct >= 0 ? "▲" : "▼"}
            <CountUp value={Math.abs(d.growth_rate_pct)} decimals={1} prefix={d.growth_rate_pct >= 0 ? "+" : "−"} suffix="%" />
          </span>
        }
        sub="vs last year"
        accent={d.growth_rate_pct >= 0}
      />

      {/* chart — 24-month interest trend */}
      <motion.div variants={item} className="col-span-8 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-3.5 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Public interest — last {d.interest_series.length} months</h3>
        <TrendArea labels={labels} values={d.interest_series} height={250} />
      </motion.div>

      {/* signal profile (radar — all angles at once) */}
      <motion.div variants={item} className="col-span-4 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-2 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Signal profile</h3>
        <SignalRadar dims={radar.map((r) => ({ name: r.k, value: r.v }))} height={244} />
      </motion.div>

      {/* year over year */}
      <motion.div variants={item} className="col-span-6 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <h3 className="mb-3.5 text-[12.5px] font-semibold uppercase tracking-wide text-muted">Year over year</h3>
        {hasYoY ? (
          <YoYChart labels={yoyLabels} cur={d.yoy_this!} prev={d.yoy_last!} height={216} />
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
        <SeasonHeatmap values={season.map((s) => s.v)} height={150} />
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
        {(() => {
          const g = getTryGuidance(d);
          return (
            <div className="mt-4 rounded-xl border border-line bg-surface-2/50 p-3.5">
              <div className="flex items-center gap-2">
                <Target className="size-3.5 text-muted" />
                <span className="text-[11.5px] font-semibold uppercase tracking-wide text-muted">Should you try it?</span>
                <span className={`ml-auto rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tryToneCls[g.tone]}`}>{g.label}</span>
              </div>
              <p className="mt-2 text-[12.5px]/[1.55] text-muted">{g.why}</p>
            </div>
          );
        })()}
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

      {/* related niches (real — Google autocomplete) */}
      {d.related_terms && d.related_terms.length > 0 && (
        <motion.div variants={item} className="dl-noprint col-span-12 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
          <div className="mb-3 flex items-center gap-2">
            <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark">
              <Compass className="size-3.5" />
            </span>
            <h3 className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">
              Related niches to explore
            </h3>
            <span className="text-[11px] text-faint">· real searches people make</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {d.related_terms.map((t) => (
              <button
                key={t}
                onClick={() => onPick(t)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[12.5px] capitalize text-muted transition-colors hover:border-teal hover:bg-teal-soft hover:text-teal-dark"
              >
                {t}
                <ArrowUpRight className="size-3" />
              </button>
            ))}
          </div>
        </motion.div>
      )}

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

      {/* methodology — how the score is built */}
      <motion.section variants={item} className="col-span-12 rounded-2xl border border-line bg-surface-2/60 p-5">
        <h2 className="font-[family-name:var(--font-sora)] text-[15px] font-bold text-ink">
          How the demand score is built
        </h2>
        <p className="mt-1 max-w-[80ch] text-[12.5px] text-muted">
          The 0–100 score is a weighted blend of real public-interest signals — never a guess. If a
          term has no reliable signal, we show no score at all.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Factor c="#2563eb" t="Interest level" d="How much attention the niche gets now, from live Wikipedia pageviews." />
          <Factor c="#7c3aed" t="12-mo momentum" d="Whether interest is climbing or fading over the last year (YoY)." />
          <Factor c="#0891b2" t="Consistency" d="Steady demand vs one-off spikes — steadier is safer to stock." />
          <Factor c="#ea580c" t="Seasonal lift" d="How strongly demand swings by calendar month, and when it peaks." />
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-line pt-4 text-[12px] sm:grid-cols-2 lg:grid-cols-3">
          <Gloss k="Demand score" v="Weighted 0–100 blend of the signals above." />
          <Gloss k="Verdict" v="GO (strong), WATCH (mixed), AVOID (weak/declining)." />
          <Gloss k="YoY growth" v="This year vs last year — strips out seasonality." />
          <Gloss k="Lifecycle" v="Emerging → Growing → Peaking → Declining → Saturated." />
          <Gloss k="Seasonality" v="Average interest per calendar month, peak highlighted." />
          <Gloss k="Confidence" v="How much history backs the score (more months = higher)." />
        </dl>
      </motion.section>
    </motion.div>
  );
}

function Factor({ c, t, d }: { c: string; t: string; d: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <span className="block size-2.5 rounded-full" style={{ background: c }} />
      <h3 className="mt-2.5 text-[13.5px] font-semibold text-ink">{t}</h3>
      <p className="mt-1 text-[12px] leading-relaxed text-muted">{d}</p>
    </div>
  );
}

function Gloss({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 font-semibold text-ink">{k}:</dt>
      <dd className="text-muted">{v}</dd>
    </div>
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
  v: React.ReactNode;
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

function CompareBar({
  open,
  q,
  setQ,
  loading,
  hasData,
  onOpen,
  onRun,
  onClose,
}: {
  open: boolean;
  q: string;
  setQ: (v: string) => void;
  loading: boolean;
  hasData: boolean;
  onOpen: () => void;
  onRun: () => void;
  onClose: () => void;
}) {
  if (!open) {
    return (
      <button
        onClick={onOpen}
        className="inline-flex items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark"
      >
        <GitCompare className="size-4" /> Compare
      </button>
    );
  }
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onRun(); }}
      className="flex items-center gap-2 rounded-[10px] border border-line bg-surface-2 py-1 pl-3 pr-1"
    >
      <GitCompare className="size-4 text-teal" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
        placeholder="Compare with another niche…"
        className="h-8 w-[220px] bg-transparent text-[13px] text-ink outline-none placeholder:text-faint"
      />
      <button
        type="submit"
        disabled={loading || q.trim().length < 2}
        className="rounded-[8px] bg-teal px-3 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-teal-dark disabled:opacity-60"
      >
        {loading ? "…" : hasData ? "Update" : "Compare"}
      </button>
      <button type="button" onClick={onClose} aria-label="Close compare" className="grid size-7 place-items-center rounded-[8px] text-faint hover:text-ink">
        <X className="size-4" />
      </button>
    </form>
  );
}

function CompareSkeleton() {
  return <div className="col-span-12 h-[150px] animate-pulse rounded-2xl bg-slate-200/70" />;
}

function CmpCell({ d, win }: { d: DemandResult; win: boolean }) {
  const score = d.demand_score ?? 0;
  const yoy = d.growth_rate_pct ?? 0;
  const ok = d.status === "ok" && d.demand_score != null;
  return (
    <div className={`relative flex-1 rounded-xl border p-4 ${win ? "border-teal bg-teal-soft/40" : "border-line bg-surface"}`}>
      {win && (
        <span className="absolute -top-2.5 left-4 inline-flex items-center gap-1 rounded-full bg-teal px-2 py-0.5 text-[10.5px] font-bold text-white">
          <Trophy className="size-3" /> Stronger
        </span>
      )}
      <div className="truncate text-[14px] font-bold capitalize text-ink">{d.query}</div>
      {ok ? (
        <>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-[family-name:var(--font-sora)] text-[30px] font-extrabold leading-none text-ink">{score}</span>
            <span className="mb-1 text-[11px] text-faint">/100</span>
            <span className={`mb-0.5 ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${d.verdict === "GO" ? "bg-go/10 text-go" : d.verdict === "AVOID" ? "bg-avoid/10 text-avoid" : "bg-[#fbf0d9] text-[#c9820a]"}`}>
              {d.verdict}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <CmpStat k="YoY" v={`${yoy >= 0 ? "+" : ""}${yoy}%`} good={yoy >= 0} />
            <CmpStat k="Stage" v={d.lifecycle_stage ?? "—"} />
            <CmpStat k="Trend" v={d.trend_direction ?? "—"} />
          </div>
        </>
      ) : (
        <p className="mt-3 text-[12.5px] text-muted">No public signal found for this term.</p>
      )}
    </div>
  );
}

function CmpStat({ k, v, good }: { k: string; v: string; good?: boolean }) {
  return (
    <div className="rounded-lg bg-surface-2 px-2 py-1.5">
      <div className="text-[10px] font-medium uppercase tracking-wide text-faint">{k}</div>
      <div className={`mt-0.5 truncate text-[12.5px] font-bold ${good === undefined ? "text-ink" : good ? "text-go" : "text-avoid"}`}>{v}</div>
    </div>
  );
}

function CompareStrip({ a, b }: { a: DemandResult; b: DemandResult }) {
  const sa = a.demand_score ?? -1;
  const sb = b.demand_score ?? -1;
  const bothOk = a.status === "ok" && b.status === "ok" && sa >= 0 && sb >= 0;
  return (
    <motion.div variants={item} className="col-span-12 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark">
          <GitCompare className="size-3.5" />
        </span>
        <h3 className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">Head-to-head</h3>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <CmpCell d={a} win={bothOk && sa > sb} />
        <div className="grid place-items-center text-[12px] font-bold text-faint sm:px-1">VS</div>
        <CmpCell d={b} win={bothOk && sb > sa} />
      </div>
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

