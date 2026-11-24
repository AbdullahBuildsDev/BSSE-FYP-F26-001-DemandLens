export type EvidenceLink = { source: string; label: string; url: string };
export type SignalBar = { name: string; value: number };
export type AiInsight = {
  headline?: string;
  recommendation?: string;
  buyer?: string;
  angle?: string;
  risks?: string[];
  best_time?: string;
  model?: string | null;
};

export type DemandResult = {
  status?: "ok" | "insufficient_data";
  query: string;
  message?: string | null;
  demand_score: number;
  verdict: "GO" | "WATCH" | "AVOID";
  lifecycle_stage: string;
  trend_direction: string;
  growth_rate_pct: number;
  interest_series: number[];
  month_labels?: string[];
  yoy_this?: number[];
  yoy_last?: number[];
  seasonality?: number[];
  yoy_growth_pct?: number | null;
  signal_breakdown: SignalBar[];
  reasoning: string;
  confidence: "high" | "medium" | "low" | "none";
  evidence: EvidenceLink[];
  data_source: string;
  matched_topic?: string | null;
  ai_insight?: AiInsight | null;
};

// Live Python FastAPI backend (Render) — real Wikipedia signal + Supabase DB.
// Override with NEXT_PUBLIC_API_BASE for local/other backends.
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "https://demandlens-api-ol52.onrender.com";

export async function fetchDemand(q: string): Promise<DemandResult> {
  const r = await fetch(`${API_BASE}/api/demand?q=${encodeURIComponent(q)}`);
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

export async function pingHealth(): Promise<boolean> {
  try {
    const r = await fetch(`${API_BASE}/health`);
    return r.ok;
  } catch {
    return false;
  }
}

export const LIFECYCLE = ["Emerging", "Growing", "Peaking", "Declining", "Saturated"];
