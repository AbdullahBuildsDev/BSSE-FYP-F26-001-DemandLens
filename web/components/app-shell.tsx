"use client";

import { useState } from "react";
import { Sidebar, type View } from "./sidebar";
import { Topbar } from "./topbar";
import { DemandResearch } from "./demand-research";
import { StoreAudit } from "./store-audit";

export function AppShell() {
  const [online, setOnline] = useState<boolean | undefined>(undefined);
  const [view, setView] = useState<View>("demand");
  return (
    <div className="flex min-h-screen">
      <Sidebar active={view} onSelect={setView} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar crumb={view === "demand" ? "Demand Research" : "Store Audit"} online={online} />
        <main className="flex-1">
          {view === "demand" ? <DemandResearch onApi={setOnline} /> : <StoreAudit onApi={setOnline} />}
        </main>
        <footer className="border-t border-line py-5 text-center text-[12px] text-faint">
          DemandLens · an AI-powered store &amp; demand intelligence platform · FYP BSSE-FYP-F26-001 · © 2026
        </footer>
      </div>
    </div>
  );
}
