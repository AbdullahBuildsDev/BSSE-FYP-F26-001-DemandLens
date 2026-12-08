"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";

/* An animated "how DemandLens works" pipeline — nodes light up stage by stage
   while a live run-log streams on the right (Render-architecture style). */
const STAGES = [
  { icon: "🔎", title: "Product in", sub: "ergonomic office chair", log: 'Analyzing "ergonomic office chair"' },
  { icon: "📡", title: "Collect signals", sub: "demand · trends · ads · conversations", log: "Fetching demand, trends, ads & buyer conversations" },
  { icon: "🧠", title: "Demand Radar · LLM", sub: "reads & weighs the signals", log: "Demand Radar scoring the signals (LLM)" },
  { icon: "📉", title: "Lifecycle Classifier", sub: "ML · 92% accuracy", log: "Lifecycle: Growth stage · 92% confidence" },
  { icon: "🧭", title: "Niche Recommender", sub: "embeddings", log: "Found 6 adjacent niches to explore" },
  { icon: "✅", title: "Verdict", sub: "GO · WATCH · AVOID", log: "Verdict: GO · demand score 87 · evidence linked" },
];
const RUN_ID = "7f3a2c";

function Badge({ state }) {
  if (state === "done") return <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/12 px-2 py-0.5 text-[11px] font-medium text-emerald-400">✓ Done</span>;
  if (state === "run") return <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2 py-0.5 text-[11px] font-medium text-brand"><span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-brand border-t-transparent" /> Running</span>;
  return <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-muted">Queued</span>;
}

export default function Pipeline() {
  const N = STAGES.length;
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s >= N ? 0 : s + 1)), 1150);
    return () => clearInterval(t);
  }, [N]);

  const done = step >= N;
  const logs = STAGES.slice(0, Math.min(step + 1, N)).map((s, i) => ({ text: s.log, running: i === step && !done }));
  const pct = Math.round((Math.min(step, N) / N) * 100);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-panel p-5 sm:p-7">
      {/* aurora glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-70">
        <div className="aurora absolute inset-0" />
      </div>

      {/* breadcrumb */}
      <div className="mb-5 flex items-center gap-2 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-300"><span className="h-4 w-4 rounded bg-gradient-to-br from-brand to-brand2" /> DemandLens</span>
        <span>›</span>
        <span className="inline-flex items-center gap-1.5">{done ? "✓ Run complete" : "◐ Live run"}</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* nodes / rail */}
        <div>
          {STAGES.map((s, i) => {
            const state = done || i < step ? "done" : i === step ? "run" : "todo";
            const lit = state !== "todo";
            return (
              <div key={s.title} className="relative flex gap-4">
                {/* rail + node dot */}
                <div className="relative flex w-5 justify-center">
                  {i < N - 1 && <span className="absolute left-1/2 top-7 h-full w-px -translate-x-1/2" style={{ background: lit ? "linear-gradient(to bottom, #7c5cff, #4c2fb3)" : "#26262d" }} />}
                  <span
                    className={`relative z-10 mt-4 grid h-5 w-5 place-items-center rounded-full border-2 transition ${
                      state === "done" ? "border-brand bg-brand text-white" : state === "run" ? "border-brand bg-brand/20" : "border-line bg-panel"
                    }`}
                    style={state === "run" ? { boxShadow: "0 0 0 4px rgba(124,92,255,.18)" } : undefined}
                  >
                    {state === "done" && <span className="text-[10px] leading-none">✓</span>}
                    {state === "run" && <span className="h-2 w-2 animate-pulse rounded-full bg-brand" />}
                  </span>
                </div>

                {/* card */}
                <div
                  className={`mb-3 flex flex-1 items-center justify-between gap-3 rounded-xl border bg-ink px-4 py-3 transition duration-300 ${
                    state === "run" ? "border-brand/60 shadow-lg shadow-brand/20" : state === "done" ? "border-line" : "border-line opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition ${lit ? "bg-brand/15 text-brand" : "bg-white/5 text-muted"}`}>
                      <Icon e={s.icon} className="h-[18px] w-[18px]" />
                    </span>
                    <div>
                      <p className="text-sm font-medium leading-tight">{s.title}</p>
                      <p className="text-xs text-muted">{s.sub}</p>
                    </div>
                  </div>
                  <Badge state={state} />
                </div>
              </div>
            );
          })}
        </div>

        {/* live run log */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-[#0a0a0d]">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-xs">
            <span className="font-mono text-zinc-400">demandlens · run {RUN_ID}</span>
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
          {/* progress */}
          <div className="px-4 pb-4">
            <div className="h-1 overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-brand2 transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
