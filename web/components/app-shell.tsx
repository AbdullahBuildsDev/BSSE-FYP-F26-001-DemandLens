"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { DemandResearch } from "./demand-research";

export function AppShell() {
  const [online, setOnline] = useState<boolean | undefined>(undefined);
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar online={online} />
        <main className="flex-1">
          <DemandResearch onApi={setOnline} />
        </main>
        <footer className="border-t border-line py-5 text-center text-[12px] text-faint">
          DemandLens · an AI-powered store &amp; demand intelligence platform · FYP BSSE-FYP-F26-001 · © 2026
        </footer>
      </div>
    </div>
  );
}
