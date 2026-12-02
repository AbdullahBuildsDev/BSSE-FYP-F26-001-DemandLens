"use client";
import { useEffect, useState } from "react";
import Chart from "./Chart";
import Counter from "./Counter";

const COL = { GO: "#34d399", WATCH: "#fbbf24", AVOID: "#f87171" };
const TXT = {
  GO: "Strong, rising demand. This is a good product to test.",
  WATCH: "Demand is mixed. Watch the trend before you buy stock.",
  AVOID: "Demand looks weak or saturated. Consider a different niche.",
};
const stageOf = (s) => (s >= 70 ? "Growth" : s >= 50 ? "Maturity" : "Saturated");
const card = "rounded-xl border border-line bg-panel p-5 fade-up";

export default function ReportView({ report }) {
  const { q, score, verdict, bars, src } = report;
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 80); return () => clearTimeout(t); }, []);
  const C = 2 * Math.PI * 52;
  const change = Math.round(((bars[bars.length - 1] - bars[0]) / bars[0]) * 100);
  const color = COL[verdict];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${card} flex items-center gap-5`}>
          <div className="relative h-32 w-32 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#26262d" strokeWidth="10" />
              <circle cx="60" cy="60" r="52" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={on ? C * (1 - score / 100) : C}
                style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(.22,1,.36,1)", filter: `drop-shadow(0 0 8px ${color}88)` }} />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div><p className="text-3xl font-semibold leading-none"><Counter to={score} /></p><p className="mt-1 text-[11px] text-muted">of 100</p></div>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-muted">Verdict</p>
            <p className="text-4xl font-semibold" style={{ color }}>{verdict}</p>
            <p className="mt-1 truncate text-sm capitalize text-zinc-400">{q}</p>
          </div>
        </div>
        <div className={`${card} lg:col-span-2`} style={{ animationDelay: "120ms" }}>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-medium">Demand trend · last 12 months</p>
            <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ color: change >= 0 ? "#34d399" : "#f87171", background: change >= 0 ? "#34d39920" : "#f8717120" }}>
              {change >= 0 ? "▲ +" : "▼ "}{change}%
            </span>
          </div>
          <Chart data={bars} height={200} />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card} style={{ animationDelay: "220ms" }}>
          <p className="text-sm font-medium">Evidence sources</p>
          <div className="mt-4 space-y-4">
            {src.map(([n, v], i) => (
              <div key={n}>
                <div className="mb-1.5 flex justify-between text-sm"><span className="text-zinc-300">{n}</span><span className="text-muted">{v}/100</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-2 rounded-full bg-gradient-to-r from-brand2 to-brand" style={{ width: on ? `${v}%` : "0%", transition: `width 1.1s cubic-bezier(.22,1,.36,1) ${i * 130}ms` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={card} style={{ animationDelay: "320ms" }}>
          <p className="text-sm font-medium">Recommendation</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border px-3 py-1" style={{ borderColor: color, color }}>{verdict}</span>
            <span className="rounded-full border border-line px-3 py-1 text-zinc-300">Lifecycle: {stageOf(score)}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-zinc-300">{TXT[verdict]}</p>
        </div>
      </div>
    </div>
  );
}
