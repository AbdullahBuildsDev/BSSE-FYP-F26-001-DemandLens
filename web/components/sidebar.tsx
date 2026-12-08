"use client";

import { motion } from "framer-motion";
import {
  Radar,
  Store,
  TrendingUp,
  ArrowLeftRight,
  Sparkles,
  LayoutGrid,
  Settings,
  ChevronDown,
} from "lucide-react";

export type View = "demand" | "audit" | "trending" | "reports";

type Item = { label: string; icon: React.ElementType; view?: View; soon?: boolean };

const INTEL: Item[] = [
  { label: "Demand Research", icon: Radar, view: "demand" },
  { label: "Store Audit", icon: Store, view: "audit" },
  { label: "Trending", icon: TrendingUp, view: "trending" },
  { label: "Sourcing", icon: ArrowLeftRight, soon: true },
  { label: "Product Improvement", icon: Sparkles, soon: true },
];
const WORKSPACE: Item[] = [
  { label: "Reports", icon: LayoutGrid, view: "reports" },
  { label: "Settings", icon: Settings, soon: true },
];

function NavItem({
  item,
  i,
  active,
  onSelect,
}: {
  item: Item;
  i: number;
  active: boolean;
  onSelect?: (v: View) => void;
}) {
  const Icon = item.icon;
  return (
    <motion.button
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.03 * i, duration: 0.25 }}
      onClick={() => item.view && onSelect?.(item.view)}
      disabled={!item.view}
      className={`group flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-teal text-white shadow-[0_6px_16px_rgba(124,58,237,0.35)]"
          : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
      } ${item.soon ? "cursor-not-allowed" : ""}`}
    >
      <Icon className="size-[18px] shrink-0 opacity-90" strokeWidth={2} />
      <span className="truncate">{item.label}</span>
      {item.soon && (
        <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-slate-400">
          soon
        </span>
      )}
    </motion.button>
  );
}

export function Sidebar({ active, onSelect }: { active: View; onSelect?: (v: View) => void }) {
  return (
    <aside className="sticky top-0 flex h-screen max-h-screen w-[258px] shrink-0 flex-col self-start overflow-hidden bg-navy px-3.5 py-5 text-slate-300">
      {/* brand */}
      <div className="flex items-center gap-2.5 px-2 pb-4">
        <span className="grid size-8 place-items-center rounded-[9px] bg-teal text-base">🦉</span>
        <span className="font-[family-name:var(--font-sora)] text-[19px] font-bold text-white">
          Demand<span className="text-[#5EEAD4]">Lens</span>
        </span>
      </div>

      {/* workspace */}
      <button className="mb-3.5 flex items-center gap-2.5 rounded-[11px] border border-white/10 bg-white/[0.05] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.08]">
        <span className="grid size-[30px] shrink-0 place-items-center rounded-lg bg-teal text-[11px] font-bold text-white">
          AC
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold text-white">The AC Outlet</span>
          <span className="block text-[11px] text-slate-500">Shopify · eBay · Walmart</span>
        </span>
        <ChevronDown className="size-4 text-slate-500" />
      </button>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        <p className="px-2.5 pb-1.5 pt-3.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
          Intelligence
        </p>
        {INTEL.map((it, i) => (
          <NavItem key={it.label} item={it} i={i} active={it.view === active} onSelect={onSelect} />
        ))}
        <p className="px-2.5 pb-1.5 pt-3.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>
        {WORKSPACE.map((it, i) => (
          <NavItem key={it.label} item={it} i={i + INTEL.length} active={it.view === active} onSelect={onSelect} />
        ))}
      </nav>

      {/* user */}
      <div className="mt-auto border-t border-white/[0.07] pt-3">
        <div className="flex items-center gap-2.5 p-1">
          <span className="grid size-[34px] place-items-center rounded-full bg-gradient-to-br from-teal to-teal-dark text-sm font-bold text-white">
            A
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-white">Abdullah Awan</span>
            <span className="block text-[11px] text-slate-500">FYP · BSSE-F26-001</span>
          </span>
        </div>
      </div>
    </aside>
  );
}
