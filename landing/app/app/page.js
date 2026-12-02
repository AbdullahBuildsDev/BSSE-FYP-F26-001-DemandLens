"use client";
import { useState } from "react";
import Link from "next/link";
import ReportView from "@/components/ReportView";
import { demoReport } from "@/lib/demo";

const intel = [["Demand Research", true], ["Store Audit"], ["Trending"], ["Sourcing"], ["Product Improvement"]];
const work = [["Reports"], ["Settings"]];
const examples = ["ergonomic office chair", "fidget spinner", "wireless headphones", "LED strip lights"];
const checks = ["Search demand", "Trends", "Competitor ads", "Buyer conversations"];

function NavItem({ label, active, soon }) {
  return (
    <div className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition duration-200 ${active ? "bg-brand/20 text-white" : "text-zinc-400"} ${soon ? "cursor-not-allowed" : "cursor-pointer"} ${!active ? "hover:bg-white/5 hover:text-zinc-200" : ""}`}>
      <span>{label}</span>
      {soon && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-zinc-300">soon</span>}
    </div>
  );
}

export default function Dashboard() {
  const [q, setQ] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [menu, setMenu] = useState(false);

  function analyze(text = q) {
    const t = text.trim();
    if (!t) return;
    setQ(t); setLoading(true); setReport(null);
    setTimeout(() => { setReport(demoReport(t)); setLoading(false); }, 1700);
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-panel p-4">
      <Link href="/" className="flex items-center gap-2.5 px-2 py-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/demandlens-icon.svg" alt="DemandLens" width="30" height="30" className="rounded-lg" />
        <span className="font-semibold">DemandLens</span>
      </Link>
      <div className="mt-5 flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-ink p-3 transition hover:border-brand/60">
        <span className="grid h-9 w-9 place-items-center rounded-md bg-brand/30 text-sm font-semibold">AC</span>
        <div className="min-w-0"><p className="truncate text-sm font-medium">The AC Outlet</p><p className="truncate text-xs text-muted">Shopify · eBay · Walmart</p></div>
      </div>
      <p className="mb-2 mt-6 px-3 text-xs uppercase tracking-wider text-muted">Intelligence</p>
      <nav className="space-y-1">{intel.map(([l, a]) => <NavItem key={l} label={l} active={a} soon={!a} />)}</nav>
      <p className="mb-2 mt-6 px-3 text-xs uppercase tracking-wider text-muted">Workspace</p>
      <nav className="space-y-1">{work.map(([l]) => <NavItem key={l} label={l} soon />)}</nav>
      <Link href="/" className="mt-auto rounded-md border border-line px-3 py-2 text-center text-sm text-zinc-300 transition hover:border-brand/60 hover:text-white">← Back to website</Link>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-line lg:block">{sidebar}</aside>
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMenu(false)} />
          <div className="relative h-full w-72 max-w-[85%] border-r border-line">{sidebar}</div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink/80 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button aria-label="Menu" onClick={() => setMenu(true)} className="grid h-9 w-9 place-items-center rounded-md border border-line lg:hidden">☰</button>
            <p className="text-sm text-muted">Intelligence / <span className="text-white">Demand Research</span></p>
          </div>
          <span className="rounded-md border border-line px-2.5 py-1 text-xs text-zinc-300">API <span className="ml-1 text-emerald-400">●</span></span>
        </header>

        <main className="mx-auto max-w-5xl px-4 py-10 md:px-8 md:py-14">
          <h1 className="fade-up text-3xl font-semibold tracking-tight md:text-4xl">Demand Research</h1>
          <p className="fade-up mt-2 text-zinc-400" style={{ animationDelay: "80ms" }}>Check a product&apos;s demand <i>before</i> you spend — with evidence.</p>

          <div className="fade-up mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "160ms" }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && analyze()} placeholder="Enter a product or niche…" className="input flex-1" />
            <button onClick={() => analyze()} disabled={loading} className="btn-brand h-12">{loading ? "Analyzing…" : "Analyze demand"}</button>
          </div>
          <div className="fade-up mt-4 flex flex-wrap items-center gap-2 text-sm" style={{ animationDelay: "240ms" }}>
            <span className="text-muted">Try:</span>
            {examples.map((e) => (
              <button key={e} onClick={() => analyze(e)} className="rounded-full border border-line px-3 py-1 text-zinc-300 transition hover:-translate-y-0.5 hover:border-brand hover:text-white">{e}</button>
            ))}
          </div>

          {!report && !loading && (
            <div className="fade-up mt-10 rounded-xl border border-dashed border-line bg-panel/50 px-6 py-16 text-center" style={{ animationDelay: "320ms" }}>
              <p className="text-4xl" style={{ animation: "float 4s ease-in-out infinite" }}>🦉</p>
              <h2 className="mt-4 text-lg font-medium">No product analyzed yet</h2>
              <p className="mt-1 text-sm text-zinc-400">Enter a product or niche above and hit <b className="text-white">Analyze demand</b> to build a report.</p>
            </div>
          )}

          {loading && (
            <div className="fade-up mt-10 rounded-xl border border-line bg-panel p-8">
              <p className="text-sm text-zinc-300">Analyzing “{q}”…</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-2 rounded-full bg-gradient-to-r from-brand2 to-brand" style={{ animation: "loadBar 1.7s ease-in-out both" }} /></div>
              <ul className="mt-6 grid gap-2 text-sm text-zinc-400 sm:grid-cols-2">
                {checks.map((c, i) => <li key={c} className="fade-up" style={{ animationDelay: `${i * 350}ms` }}><span className="text-emerald-400">✓</span> {c}</li>)}
              </ul>
            </div>
          )}

          {report && <div className="mt-10"><ReportView key={report.q} report={report} /><p className="mt-4 text-xs text-muted">Demo data — the backend is not connected yet. Replace <code>demoReport()</code> in <code>lib/demo.js</code> with your API call.</p></div>}
        </main>
        <footer className="px-4 pb-8 text-center text-xs text-muted">DemandLens · an AI-powered store &amp; demand intelligence platform · © 2026</footer>
      </div>
    </div>
  );
}
