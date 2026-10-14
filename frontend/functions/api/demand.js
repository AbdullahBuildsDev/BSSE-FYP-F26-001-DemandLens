/**
 * Cloudflare Pages Function — /api/demand
 * A JavaScript port of the Python Demand Radar (Module 1) so the live demo runs
 * entirely on Cloudflare Pages. The full Python engine lives in /backend.
 */
const LIFECYCLE = ["Emerging", "Growing", "Peaking", "Declining", "Saturated"];

async function sampleSeries(query, n = 12) {
  const data = new TextEncoder().encode(query.toLowerCase().trim());
  const buf = await crypto.subtle.digest("SHA-256", data);
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  let seed = BigInt("0x" + hex);
  const base = Number(30n + (seed % 40n));
  const slope = Number((seed >> 8n) % 7n) - 3;
  let rng = seed;
  const out = [];
  for (let i = 0; i < n; i++) {
    rng = (1103515245n * rng + 12345n) & 0x7fffffffn;
    const noise = Number(rng % 15n) - 7;
    out.push(Math.max(0, Math.min(100, Math.round(base + slope * i + noise))));
  }
  return out;
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

function trendSlope(s) {
  const n = s.length; if (n < 2) return 0;
  const xs = s.map((_, i) => i); const mx = mean(xs); const my = mean(s);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (s[i] - my); den += (xs[i] - mx) ** 2; }
  return den ? num / den : 0;
}
function growthRate(s) {
  const k = Math.max(1, Math.floor(s.length / 3));
  const first = mean(s.slice(0, k)); const last = mean(s.slice(-k));
  if (first === 0) return last > 0 ? 100 : 0;
  return Math.round(((last - first) / first) * 1000) / 10;
}
const recentLevel = (s) => mean(s.slice(-Math.max(1, Math.floor(s.length / 3))));

function demandScore(s) {
  const level = recentLevel(s);
  const slopeC = Math.max(0, Math.min(100, 50 + trendSlope(s) * 8));
  const consistency = Math.max(0, Math.min(100, 100 - (Math.max(...s) - Math.min(...s))));
  return Math.round(Math.max(0, Math.min(100, 0.55 * level + 0.3 * slopeC + 0.15 * consistency)));
}
function trendDirection(s) { const v = trendSlope(s); return v > 1 ? "Rising" : v < -1 ? "Falling" : "Stable"; }
function lifecycleStage(s) {
  const slope = trendSlope(s), level = recentLevel(s);
  if (slope > 2 && level < 55) return "Emerging";
  if (slope > 1) return "Growing";
  if (Math.abs(slope) <= 1 && level >= 60) return "Peaking";
  if (slope < -1.5) return "Declining";
  if (level >= 55) return "Saturated";
  return "Flat / niche";
}
function verdictOf(score, stage) {
  if (score >= 65 && (stage === "Emerging" || stage === "Growing")) return "GO";
  if ((stage === "Declining" || stage === "Saturated") && score < 55) return "AVOID";
  return "WATCH";
}
function evidence(q) {
  const e = encodeURIComponent(q);
  return [
    { source: "Google Trends", label: `Search trend for "${q}"`, url: `https://trends.google.com/trends/explore?q=${e}` },
    { source: "Meta Ad Library", label: "Who is advertising this", url: `https://www.facebook.com/ads/library/?q=${e}&ad_type=all` },
    { source: "Reddit", label: "What buyers are saying", url: `https://www.reddit.com/search/?q=${e}` },
    { source: "Amazon", label: "Best sellers & demand", url: `https://www.amazon.com/s?k=${e}` },
  ];
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (q.length < 2) {
    return new Response(JSON.stringify({ error: "q must be at least 2 characters" }), {
      status: 400, headers: { "content-type": "application/json" },
    });
  }
  const series = await sampleSeries(q);
  const score = demandScore(series);
  const stage = lifecycleStage(series);
  const direction = trendDirection(series);
  const growth = growthRate(series);
  const verdict = verdictOf(score, stage);
  const level = recentLevel(series);
  const momentum = Math.max(0, Math.min(100, 50 + trendSlope(series) * 8));
  const stability = Math.max(0, Math.min(100, 100 - (Math.max(...series) - Math.min(...series))));
  const sign = growth >= 0 ? "+" : "";
  const result = {
    query: q,
    demand_score: score,
    verdict,
    lifecycle_stage: stage,
    trend_direction: direction,
    growth_rate_pct: growth,
    interest_series: series,
    signal_breakdown: [
      { name: "Search demand", value: Math.round(level) },
      { name: "Momentum", value: Math.round(momentum) },
      { name: "Stability", value: Math.round(stability) },
    ],
    reasoning: `"${q}" shows a ${direction.toLowerCase()} search trend (${sign}${growth}% across the window) and sits in the ${stage.toLowerCase()} stage. Demand score ${score}/100 → ${verdict}.`,
    confidence: "low",
    evidence: evidence(q),
    data_source: "sample_data",
  };
  return new Response(JSON.stringify(result), {
    headers: { "content-type": "application/json", "access-control-allow-origin": "*" },
  });
}
