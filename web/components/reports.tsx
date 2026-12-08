"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  LayoutGrid,
  Star,
  Trash2,
  RefreshCw,
  Radar,
  History,
  Gauge,
  CheckCircle2,
  Bell,
} from "lucide-react";
import {
  fetchHistory,
  fetchStats,
  fetchDemand,
  pingHealth,
  type HistoryItem,
  type DemandStats,
  type DemandResult,
} from "@/lib/api";
import { useWatchlist } from "@/lib/watchlist";
import { CountUp } from "./charts";

const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

const verdictCls: Record<string, string> = {
  GO: "bg-go/10 text-go",
  WATCH: "bg-[#fbf0d9] text-[#c9820a]",
  AVOID: "bg-avoid/10 text-avoid",
};

type Check = { loading: boolean; score?: number | null; verdict?: string | null; ok?: boolean };

export function Reports({
  onApi,
  onResearch,
}: {
  onApi?: (online: boolean) => void;
  onResearch?: (q: string) => void;
}) {
  const [watch, , removeWatch] = useWatchlist();
  const [stats, setStats] = useState<DemandStats | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checks, setChecks] = useState<Record<string, Check>>({});
  const [recheckAll, setRecheckAll] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [s, h] = await Promise.all([fetchStats(), fetchHistory(20)]);
      setStats(s);
      setHistory(h);
      onApi?.(true);
    } catch {
      onApi?.(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    pingHealth().then((ok) => onApi?.(ok));
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function recheck(q: string): Promise<DemandResult | null> {
    setChecks((c) => ({ ...c, [q]: { loading: true } }));
    try {
      const res = await fetchDemand(q);
      const ok = res.status === "ok" && res.demand_score != null;
      setChecks((c) => ({
        ...c,
        [q]: { loading: false, score: res.demand_score, verdict: res.verdict, ok },
      }));
      return res;
    } catch {
      setChecks((c) => ({ ...c, [q]: { loading: false, ok: false } }));
      return null;
    }
  }

  async function recheckEverything() {
    if (!watch.length) return;
    setRecheckAll(true);
    for (const q of watch) {
      // Sequential: kind to the free backend + avoids a burst of cold-start calls.
      // eslint-disable-next-line no-await-in-loop
      await recheck(q);
    }
    setRecheckAll(false);
  }

  const alerts = watch.filter((q) => checks[q]?.verdict === "GO");

  return (
    <div className="mx-auto w-full max-w-[1160px] px-7 py-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-sora)] text-[23px] font-extrabold text-ink">Reports</h1>
          <p className="mt-1 text-sm text-muted">
            Your saved research in one place — watchlist, live re-checks and analysis history.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-[9px] border border-line bg-surface px-3.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:border-teal hover:text-teal-dark disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {/* KPIs */}
      <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Kpi icon={History} k="Analyses saved" v={<CountUp value={stats?.total_analyses ?? 0} />} sub="all time" />
        <Kpi icon={CheckCircle2} k="Scored" v={<CountUp value={stats?.scored ?? 0} />} sub="had real signal" />
        <Kpi
          icon={Gauge}
          k="Avg demand"
          v={stats?.avg_demand_score != null ? <CountUp value={stats.avg_demand_score} decimals={1} /> : "—"}
          sub="/100 across scored"
        />
        <Kpi icon={Star} k="Watchlist" v={<CountUp value={watch.length} />} sub="niches tracked" />
      </div>

      {/* alerts */}
      {alerts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex items-start gap-3 rounded-2xl border border-go/40 bg-go/5 p-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-go/15 text-go">
            <Bell className="size-4" />
          </span>
          <div className="text-[13.5px] text-ink">
            <b>{alerts.length} watchlist niche{alerts.length === 1 ? "" : "s"} now reads GO</b> — strong demand right now:{" "}
            <span className="font-semibold capitalize text-go">{alerts.join(", ")}</span>.
          </div>
        </motion.div>
      )}

      {/* watchlist */}
      <motion.div initial="hidden" animate="show" variants={item} className="mb-4 rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark"><Star className="size-3.5" /></span>
            <h2 className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">Watchlist</h2>
          </div>
          {watch.length > 0 && (
            <button
              onClick={recheckEverything}
              disabled={recheckAll}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-3 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-teal-dark disabled:opacity-60"
            >
              <RefreshCw className={`size-3.5 ${recheckAll ? "animate-spin" : ""}`} /> {recheckAll ? "Checking…" : "Re-check all demand"}
            </button>
          )}
        </div>

        {watch.length === 0 ? (
          <p className="py-6 text-center text-[13.5px] text-muted">
            Nothing starred yet. Tap the ☆ on any niche in <b>Trending</b> or <b>Demand Research</b> to track it here.
          </p>
        ) : (
          <div className="divide-y divide-line">
            {watch.map((q) => {
              const c = checks[q];
              return (
                <div key={q} className="flex items-center gap-3 py-3">
                  <Star className="size-4 shrink-0 fill-[#c9820a] text-[#c9820a]" />
                  <span className="min-w-0 flex-1 truncate text-[14px] font-semibold capitalize text-ink">{q}</span>

                  {c?.loading ? (
                    <span className="h-6 w-16 animate-pulse rounded-md bg-slate-200/70" />
                  ) : c && c.ok ? (
                    <span className="flex items-center gap-2">
                      <span className="font-[family-name:var(--font-sora)] text-[16px] font-extrabold text-ink">{c.score}</span>
                      {c.verdict && <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${verdictCls[c.verdict] ?? "bg-surface-2 text-muted"}`}>{c.verdict}</span>}
                    </span>
                  ) : c && !c.ok ? (
                    <span className="text-[12px] text-faint">no signal</span>
                  ) : (
                    <button onClick={() => recheck(q)} className="rounded-lg border border-line px-2.5 py-1.5 text-[12px] text-muted transition-colors hover:border-teal hover:text-teal-dark">
                      Check demand
                    </button>
                  )}

                  <button onClick={() => onResearch?.(q)} title="Open full report" className="rounded-lg border border-line p-1.5 text-muted transition-colors hover:border-teal hover:text-teal-dark">
                    <Radar className="size-3.5" />
                  </button>
                  <button onClick={() => removeWatch(q)} title="Remove from watchlist" className="rounded-lg p-1.5 text-faint transition-colors hover:text-avoid">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* history */}
      <motion.div initial="hidden" animate="show" variants={item} className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark"><History className="size-3.5" /></span>
          <h2 className="text-[12.5px] font-semibold uppercase tracking-wide text-muted">Recent analyses</h2>
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-200/60" />)}
            </motion.div>
          ) : history.length === 0 ? (
            <p className="py-6 text-center text-[13.5px] text-muted">No saved analyses yet — run a few in Demand Research.</p>
          ) : (
            <motion.div key="h" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="divide-y divide-line">
              {history.map((h) => (
                <button
                  key={h.id}
                  onClick={() => onResearch?.(h.query)}
                  className="flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:bg-surface-2/60"
                >
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium capitalize text-ink">{h.query}</span>
                  {h.status === "ok" && h.demand_score != null ? (
                    <>
                      <span className="text-[13px] font-bold text-ink">{h.demand_score}</span>
                      {h.verdict && <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${verdictCls[h.verdict] ?? "bg-surface-2 text-muted"}`}>{h.verdict}</span>}
                    </>
                  ) : (
                    <span className="text-[11.5px] text-faint">no signal</span>
                  )}
                  {h.created_at && <span className="hidden w-[120px] shrink-0 text-right text-[11px] text-faint sm:block">{fmtDate(h.created_at)}</span>}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function fmtDate(s: string): string {
  const d = new Date(s);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function Kpi({ icon: Icon, k, v, sub }: { icon: React.ElementType; k: string; v: React.ReactNode; sub: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-[0_1px_2px_rgba(15,27,45,0.05)]">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-muted">
        <span className="grid size-[22px] place-items-center rounded-md bg-teal-soft text-teal-dark"><Icon className="size-3.5" /></span>
        {k}
      </div>
      <div className="mt-2.5 font-[family-name:var(--font-sora)] text-[25px] font-extrabold text-ink">{v}</div>
      <div className="mt-0.5 text-[12px] text-faint">{sub}</div>
    </div>
  );
}
