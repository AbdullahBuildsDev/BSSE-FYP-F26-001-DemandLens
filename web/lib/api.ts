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
  related_terms?: string[];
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

// ---- Service 2: Store Audit ----
export type AuditIssue = { field: string; severity: "high" | "medium" | "low"; message: string };
export type ProductAudit = {
  handle: string;
  title: string;
  description?: string;
  price?: number | null;
  compare_at?: number | null;
  inventory?: number | null;
  images: number;
  listing_score: number;
  recommendation: "Keep" | "Fix" | "Drop";
  issues: AuditIssue[];
};
export type ListingRewrite = {
  status: "ok" | "error";
  message?: string | null;
  title: string;
  description: string;
  bullets: string[];
  model?: string | null;
};
export type StoreAudit = {
  status: "ok" | "error";
  message?: string | null;
  store_name?: string | null;
  store_health: number;
  total_products: number;
  counts: Record<string, number>;
  avg_listing_score: number;
  issue_breakdown: SignalBar[];
  price_stats: { min?: number | null; max?: number | null; avg?: number | null; missing?: number };
  inventory_stats: { in_stock?: number; out_of_stock?: number; total_units?: number };
  products: ProductAudit[];
};

export async function fetchAudit(csv: string, store?: string): Promise<StoreAudit> {
  const qs = store ? `?store=${encodeURIComponent(store)}` : "";
  const r = await fetch(`${API_BASE}/api/audit${qs}`, {
    method: "POST",
    headers: { "Content-Type": "text/csv" },
    body: csv,
  });
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

export async function rewriteListing(
  title: string,
  description: string,
  issues: string[],
): Promise<ListingRewrite> {
  const r = await fetch(`${API_BASE}/api/rewrite`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description, issues }),
  });
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

export async function connectShopify(
  shop: string,
  token: string,
  store?: string
): Promise<StoreAudit> {
  const r = await fetch(`${API_BASE}/api/connect/shopify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shop, token, store: store || null }),
  });
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

// ---- Service 3: Trending ----
export type TrendingItem = {
  query: string;
  topic: string;
  category?: string;
  demand_score: number;
  growth_pct: number;
  opportunity?: number;
  lifecycle_stage: string;
  trend_direction: string;
  sparkline: number[];
  why: string;
  evidence: EvidenceLink[];
};
export type TrendingResult = {
  status: "ok" | "insufficient_data";
  message?: string | null;
  generated_at?: string | null;
  scanned: number;
  categories?: string[];
  items: TrendingItem[];
};

export async function fetchTrending(refresh = false): Promise<TrendingResult> {
  const qs = refresh ? "?refresh=true" : "";
  const r = await fetch(`${API_BASE}/api/trending${qs}`);
  if (!r.ok) throw new Error(`API ${r.status}`);
  return r.json();
}

export type HistoryItem = {
  id: number;
  query: string;
  status: string;
  verdict?: string | null;
  demand_score?: number | null;
  data_source?: string | null;
  created_at?: string | null;
};
export type DemandStats = {
  total_analyses: number;
  scored: number;
  insufficient: number;
  avg_demand_score?: number | null;
};

export async function fetchHistory(limit = 20): Promise<HistoryItem[]> {
  const r = await fetch(`${API_BASE}/api/history?limit=${limit}`);
  if (!r.ok) throw new Error(`API ${r.status}`);
  const d = await r.json();
  return (d.items ?? []) as HistoryItem[];
}

export async function fetchStats(): Promise<DemandStats> {
  const r = await fetch(`${API_BASE}/api/stats`);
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
