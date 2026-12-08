"use client";

import { useState } from "react";
import { Sidebar, type View } from "./sidebar";
import { Topbar } from "./topbar";
import { DemandResearch } from "./demand-research";
import { StoreAudit } from "./store-audit";
import { Trending } from "./trending";
import { Reports } from "./reports";

const CRUMB: Record<View, string> = {
  demand: "Demand Research",
  audit: "Store Audit",
  trending: "Trending",
  reports: "Reports",
};

export function AppShell() {
  const [online, setOnline] = useState<boolean | undefined>(undefined);
  const [view, setView] = useState<View>("demand");
  // seed query handed from Trending -> Demand Research ("Run Demand Research")
  const [seed, setSeed] = useState<{ q: string; n: number } | null>(null);

  function researchFor(q: string) {
    setSeed({ q, n: Date.now() });
    setView("demand");
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar active={view} onSelect={setView} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar crumb={CRUMB[view]} online={online} />
        <main className="flex-1">
          {view === "demand" ? (
            <DemandResearch onApi={setOnline} seed={seed} />
          ) : view === "audit" ? (
            <StoreAudit onApi={setOnline} onResearch={researchFor} />
          ) : view === "trending" ? (
            <Trending onApi={setOnline} onResearch={researchFor} />
          ) : (
            <Reports onApi={setOnline} onResearch={researchFor} />
          )}
        </main>
        <footer className="border-t border-line py-5 text-center text-[12px] text-faint">
          DemandLens · an AI-powered store &amp; demand intelligence platform · FYP BSSE-FYP-F26-001 · © 2026
        </footer>
      </div>
    </div>
  );
}
