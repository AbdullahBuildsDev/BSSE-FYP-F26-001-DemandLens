"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

/* ============================================================================
   Hero "science" demo — the whole DemandLens engine, running live.
   Product in → signals collected → 3 AI modules → GO/WATCH/AVOID verdict.
   Loops forever. Styled as a dark product mockup inside the browser frame.
   ========================================================================== */

/* the four real evidence feeds DemandLens reads */
const SIGNALS = [
  { icon: "📡", k: "Wikipedia pageviews", v: "48.2k / mo" },
  { icon: "🔎", k: "Google autocomplete", v: "26 queries" },
  { icon: "🧾", k: "Marketplace listings", v: "1,240 found" },
  { icon: "🧭", k: "Seasonal history", v: "4 yrs trend" },
];

/* the three AI modules (the "science") */
const MODULES = [
  { icon: "🧠", title: "Demand Radar", sub: "LLM · reads & weighs every signal", log: "Demand Radar scoring signals (LLM)…" },
  { icon: "📉", title: "Lifecycle Classifier", sub: "ML · 92% accuracy", log: "Lifecycle → Growth stage · 92% confidence" },
  { icon: "🧠", title: "Niche Recommender", sub: "embeddings · adjacent niches", log: "Found 6 adjacent niches to explore" },
];

/* phase map: 0 product · 1 signals · 2 radar · 3 lifecycle · 4 recommender · 5 verdict(done) */
const LOGS = [
  'Analyzing "ergonomic office chair"',
  "Collecting demand, trends, listings & seasonality",
  MODULES[0].log,
  MODULES[1].log,
  MODULES[2].log,
  "Verdict: GO · demand score 87 · evidence linked",
];
const N = 6;

function Dot({ on }) {
  return (
    <svg viewBox="0 0 20 26" className="h-6 w-5" preserveAspectRatio="none" aria-hidden>
      <line x1="10" y1="0" x2="10" y2="26" strokeWidth="2" strokeLinecap="round"
        stroke={on ? "#7c5cff" : "#26262d"} className={on ? "flow-dash" : ""} />
    </svg>
  );
}

function SectionLabel({ children }) {
  return <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">{children}</p>;
}

export default function HeroScience() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s >= N - 1 ? 0 : s + 1)), 1250);
    return () => clearInterval(t);
  }, []);

  const done = step >= N - 1; // verdict reached
  const logs = LOGS.slice(0, step + 1).map((text, i) => ({ text, running: i === step && !done }));
  const pct = Math.round(((step) / (N - 1)) * 100);

  const modState = (idx) => {
    const myStep = idx + 2; // radar=2, lifecycle=3, recommender=4
    if (step > myStep) return "done";
    if (step === myStep) return "run";
    return "todo";
  };

  return (
    <div className="relative overflow-hidden bg-panel p-4 sm:p-6">
      {/* aurora glow behind */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-60"><div className="aurora absolute inset-0" /></div>

      {/* breadcrumb / status */}
      <div className="mb-4 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-2 font-medium text-zinc-300">
          <span className="h-4 w-4 rounded bg-gradient-to-br from-brand to-brand2" /> DemandLens engine
        </span>
        <span className={`inline-flex items-center gap-1.5 font-medium ${done ? "text-emerald-400" : "text-brand"}`}>
          {done ? "✓ Run complete" : <><span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-brand border-t-transparent" /> Live run</>}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* ---------------- the flow ---------------- */}
        <div>
          {/* 1 · product in */}
          <SectionLabel>You enter a product</SectionLabel>
          <div className={`flex items-center gap-3 rounded-xl border bg-ink px-4 py-3 transition ${step >= 0 ? "border-brand/50" : "border-line"}`}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand"><Icon e="🔎" className="h-[18px] w-[18px]" /></span>
            <div className="min-w-0">
              <p className="text-[11px] text-muted">Product / niche</p>
              <p className="truncate text-sm font-medium text-white">ergonomic office chair<span className="caret ml-0.5 text-brand">▋</span></p>
            </div>
          </div>

          <div className="flex justify-center"><Dot on={step >= 1} /></div>

          {/* 2 · signals collected */}
          <SectionLabel>DemandLens reads real public signals</SectionLabel>
          <div className="grid grid-cols-2 gap-2">
            {SIGNALS.map((s, i) => {
              const on = step >= 1;
              return (
                <div key={s.k} className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 transition duration-300 ${on ? "border-brand/40 bg-brand/5" : "border-line bg-ink opacity-55"}`} style={on ? { transitionDelay: `${i * 90}ms` } : undefined}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${on ? "bg-brand/15 text-brand" : "bg-white/5 text-muted"}`}><Icon e={s.icon} className="h-4 w-4" /></span>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-medium leading-tight text-zinc-200">{s.k}</p>
                    <p className="text-[10.5px] text-muted">{on ? s.v : "…"}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center"><Dot on={step >= 2} /></div>

          {/* 3 · the engine (3 AI modules) */}
          <SectionLabel>3 AI modules do the science</SectionLabel>
          <div className="space-y-2">
            {MODULES.map((m, i) => {
              const st = modState(i);
              const lit = st !== "todo";
              return (
                <div key={m.title}
                  className={`flex items-center justify-between gap-3 rounded-xl border bg-ink px-3.5 py-2.5 transition duration-300 ${st === "run" ? "border-brand/60 core-breathe" : st === "done" ? "border-line" : "border-line opacity-55"}`}>
                  <div className="flex items-center gap-3">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition ${lit ? "bg-brand/15 text-brand" : "bg-white/5 text-muted"}`}><Icon e={m.icon} className="h-[18px] w-[18px]" /></span>
                    <div>
                      <p className="text-sm font-medium leading-tight text-white">{m.title}</p>
                      <p className="text-[11px] text-muted">{m.sub}</p>
                    </div>
                  </div>
                  {st === "done" && <span className="rounded-full bg-emerald-400/12 px-2 py-0.5 text-[10.5px] font-medium text-emerald-400">✓</span>}
                  {st === "run" && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand border-t-transparent" />}
                  {st === "todo" && <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10.5px] text-muted">queued</span>}
                </div>
              );
            })}
          </div>

          <div className="flex justify-center"><Dot on={done} /></div>

          {/* 4 · verdict */}
          <SectionLabel>You get a verdict + evidence</SectionLabel>
          <div className={`relative overflow-hidden rounded-xl border px-4 py-3.5 transition duration-500 ${done ? "border-emerald-400/40 bg-emerald-400/[0.06]" : "border-line bg-ink opacity-60"}`}>
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-muted">Verdict</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="text-xl font-bold text-white">{done ? "GO" : "…"}</span>
                  <span className="text-[12px] text-zinc-400">demand score <b className="text-white">{done ? "87" : "—"}</b> · <span className="text-emerald-400">Growth stage</span></span>
                </div>
              </div>
              {done && (
                <span className="stamp-in grid place-items-center rounded-md border-2 border-emerald-400/70 px-2.5 py-1 text-[13px] font-extrabold tracking-wide text-emerald-400">GO</span>
              )}
            </div>
            {done && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {["Wikipedia", "Google Trends", "Marketplaces", "Seasonality"].map((e) => (
                  <span key={e} className="rounded-full border border-line bg-white/[0.03] px-2 py-0.5 text-[10.5px] text-zinc-300">🔗 {e}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ---------------- live run log ---------------- */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-[#0a0a0d]">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-xs">
            <span className="font-mono text-zinc-400">demandlens · run 7f3a2c</span>
            <span className={`inline-flex items-center gap-1.5 font-medium ${done ? "text-emerald-400" : "text-brand"}`}>
              {done ? "✓ Done" : <><span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-brand border-t-transparent" /> Running</>}
            </span>
          </div>
          <div className="flex-1 space-y-1.5 p-4 font-mono text-[12.5px] leading-relaxed">
            {logs.map((l, i) => (
              <div key={i} className={`rise-in ${l.running ? "text-white" : "text-zinc-400"}`}>
                <span className="text-brand">==&gt;</span> {l.text}
                {l.running && <span className="caret ml-0.5 inline-block w-1.5 text-brand">▋</span>}
              </div>
            ))}
          </div>
          <div className="px-4 pb-4">
            <div className="mb-1.5 flex justify-between text-[10.5px] text-muted"><span>engine progress</span><span>{pct}%</span></div>
            <div className="h-1 overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-brand2 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
