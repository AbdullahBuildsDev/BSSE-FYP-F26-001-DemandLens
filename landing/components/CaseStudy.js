"use client";
import { useState } from "react";
import Link from "next/link";
import Reveal from "./Reveal";

/* Honest framing: this contrasts guessing vs using DemandLens. The "with" stats
   are the platform's real outputs (0–100 score, 48-mo history, 4 evidence sources,
   live niche scan) — no client revenue is invented. */
const DATA = {
  before: {
    lead: {
      kicker: "THE OLD WAY · GUESSWORK",
      title: "Picked on a hunch.",
      body: "No evidence, weeks of manual research, and real money on the line before a single sale. You find out if you were right after you've already spent.",
      stat: "50 / 50",
      statLabel: "ODDS IT SELLS",
    },
    cards: [
      { kind: "light", stat: "0", label: "EVIDENCE SOURCES CHECKED" },
      { kind: "dark", stat: "Weeks", label: "TO RESEARCH ONE NICHE" },
      { kind: "muted", stat: "High", label: "RISK ON STOCK & ADS" },
    ],
  },
  with: {
    lead: {
      kicker: "WITH DEMANDLENS · IN SECONDS",
      title: "Validated before you spend.",
      body: "Enter a product and get a GO / WATCH / AVOID verdict from 48 months of real public interest — demand score, trend and the evidence behind it, all linked.",
      stat: "0–100",
      statLabel: "WEIGHTED DEMAND SCORE",
    },
    cards: [
      { kind: "light", stat: "4", label: "EVIDENCE SOURCES PER VERDICT" },
      { kind: "dark", stat: "48 mo", label: "OF REAL TREND HISTORY" },
      { kind: "brand", stat: "115+", label: "NICHES SCANNED LIVE" },
    ],
  },
};

function LeadCard({ d }) {
  return (
    <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-brand/90 to-brand2 p-6 text-white">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.12em] text-white/80">{d.kicker}</p>
        <h3 className="mt-3 text-2xl font-semibold leading-tight">{d.title}</h3>
        <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-white/85">{d.body}</p>
        <Link href="/app" className="mt-5 inline-flex items-center gap-2 rounded-full bg-black/40 px-4 py-2 text-sm font-medium backdrop-blur transition hover:bg-black/55">
          Start free <span aria-hidden>→</span>
        </Link>
      </div>
      <div className="mt-6">
        <p className="text-5xl font-semibold tracking-tight">{d.stat}</p>
        <p className="mt-1 text-[11px] tracking-[0.1em] text-white/80">{d.statLabel}</p>
      </div>
    </div>
  );
}

function StatCard({ c, offset }) {
  const styles = {
    light: "bg-white text-ink border-transparent",
    dark: "bg-ink text-white border-line",
    muted: "bg-panel text-white border-line",
    brand: "bg-gradient-to-br from-brand/80 to-brand2 text-white border-transparent",
  };
  const labelCls = c.kind === "light" ? "text-zinc-500" : "text-white/70";
  return (
    <div className={`flex min-h-[300px] flex-col justify-end rounded-2xl border p-6 ${styles[c.kind]} ${offset}`}>
      <p className="text-5xl font-semibold tracking-tight">{c.stat}</p>
      <p className={`mt-2 text-[11px] font-medium tracking-[0.1em] ${labelCls}`}>{c.label}</p>
    </div>
  );
}

export default function CaseStudy() {
  const [mode, setMode] = useState("with");
  const d = DATA[mode];
  return (
    <section className="relative mx-auto max-w-7xl px-5 py-24">
      <Reveal>
        <p className="text-xs font-semibold tracking-[0.18em] text-brand">[ CASE STUDY ]</p>
        <div className="mt-4 grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
          <h2 className="text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Results that <span className="text-gradient">speak for themselves</span>.
          </h2>
          <p className="text-zinc-400">
            From a hunch to a clear call — DemandLens turns real public-interest signals into a
            decision you can defend. Here&apos;s the difference it makes.
          </p>
        </div>
      </Reveal>

      {/* toggle */}
      <div className="mt-10 flex justify-center">
        <div className="inline-flex rounded-full border border-line bg-panel p-1">
          {[["before", "↘ Before"], ["with", "↗ With DemandLens"]].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setMode(k)}
              className={`rounded-full px-5 py-2 text-sm font-medium tracking-wide transition ${
                mode === k ? "bg-gradient-to-r from-brand to-brand2 text-white shadow-lg shadow-brand/30" : "text-zinc-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* cards */}
      <div className="mt-10 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <LeadCard d={d.lead} />
        <StatCard c={d.cards[0]} offset="lg:mt-10" />
        <StatCard c={d.cards[1]} offset="" />
        <StatCard c={d.cards[2]} offset="lg:mb-8" />
      </div>

      {/* CTA bar */}
      <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-ink p-6 text-center sm:flex-row sm:text-left">
        <p className="text-zinc-200">See what DemandLens says about your next product — it&apos;s free.</p>
        <Link href="/app" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-brand to-brand2 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5">
          Check a product free <span aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
