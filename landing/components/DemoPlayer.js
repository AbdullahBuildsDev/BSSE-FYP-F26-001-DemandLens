"use client";
import { useEffect, useState } from "react";
import ReportView from "./ReportView";

const TEXT = "ergonomic office chair";
const REPORT = {
  q: TEXT, score: 87, verdict: "GO",
  bars: [30, 38, 35, 48, 52, 49, 62, 70, 66, 78, 85, 92],
  src: [["Search demand", 91], ["Trends", 84], ["Competitor ads", 72], ["Buyer conversations", 88]],
};
const STEPS = ["Enter a product", "Analyze signals", "Get a verdict"];

export default function DemoPlayer() {
  const [stage, setStage] = useState(0);
  const [typed, setTyped] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let t;
    if (stage === 0) t = typed < TEXT.length ? setTimeout(() => setTyped(typed + 1), 75) : setTimeout(() => setStage(1), 700);
    else if (stage === 1) t = setTimeout(() => setStage(2), 2200);
    else t = setTimeout(() => { setStage(0); setTyped(0); setRun((r) => r + 1); }, 7000);
    return () => clearTimeout(t);
  }, [stage, typed, playing]);

  const goto = (s) => { setStage(s); setTyped(s === 0 ? 0 : TEXT.length); setRun((r) => r + 1); };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-brand/20">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
        <span className="ml-3 rounded bg-white/5 px-3 py-1 text-xs text-muted">app.demandlens.com / demand-research</span>
      </div>
      <div className="min-h-[560px] p-4 md:p-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex h-12 flex-1 items-center rounded-md border border-line bg-ink px-4 text-sm">
            {typed === 0 && stage === 0 && <span className="text-zinc-500">Enter a product or niche…</span>}
            <span>{TEXT.slice(0, typed)}</span>{stage === 0 && <span className="caret ml-0.5 h-4 w-px bg-white" />}
          </div>
          <div className={`grid h-12 place-items-center rounded-md bg-brand px-6 text-sm font-medium ${stage === 0 && typed === TEXT.length ? "pulse-ring" : ""}`}>Analyze demand</div>
        </div>
        <div className="mt-6">
          {stage < 2 && (
            <div className="rounded-xl border border-dashed border-line px-6 py-14 text-center">
              {stage === 0 ? (
                <p className="text-sm text-zinc-400">Step 1: type any product or niche you want to check.</p>
              ) : (
                <div className="mx-auto max-w-md">
                  <p className="text-sm text-zinc-300">Reading search demand, trends, competitor ads and buyer conversations…</p>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-2 rounded-full bg-gradient-to-r from-brand2 to-brand" style={{ animation: "loadBar 2.2s ease-in-out both" }} /></div>
                </div>
              )}
            </div>
          )}
          {stage === 2 && <ReportView key={run} report={REPORT} />}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
        <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"} className="grid h-9 w-9 place-items-center rounded-full bg-white text-sm text-black transition hover:scale-110">{playing ? "❚❚" : "▶"}</button>
        {STEPS.map((s, i) => (
          <button key={s} onClick={() => goto(i)} className={`rounded-full border px-3.5 py-1.5 text-xs transition ${stage === i ? "border-brand bg-brand/20 text-white" : "border-line text-zinc-400 hover:text-white"}`}>{i + 1}. {s}</button>
        ))}
      </div>
    </div>
  );
}
