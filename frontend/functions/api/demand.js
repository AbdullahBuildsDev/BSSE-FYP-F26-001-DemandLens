/**
 * Cloudflare Pages Function — /api/demand  (Module 1 — Demand Radar)
 *
 * Real demand signal: Wikipedia pageviews (free, keyless, reliable from Cloudflare)
 * as a public-interest proxy. Google Trends' free endpoint is heavily rate-limited
 * (HTTP 429) from datacenter IPs, so it is not used here. If no real signal is
 * available for a query, we fall back to deterministic sample data so the demo
 * never breaks. The full Python engine (with pytrends) lives in /backend.
 *
 * Module 2 (Lifecycle Classifier) runs live here too: a DecisionTree trained in
 * Python (backend/ml) is exported to _lifecycle_tree.js and evaluated in JS.
 */
import { TREE } from "./_lifecycle_tree.js";

const UA = "DemandLens-FYP/0.1 (Superior University; contact: abdullahawan76001@gmail.com)";

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/* ---------- Module 2: Lifecycle Classifier (ported DecisionTree) ---------- */
function _std(s) { const m = mean(s); return Math.sqrt(mean(s.map((v) => (v - m) ** 2))); }
function _slopeLS(s) {
  const n = s.length; if (n < 2) return 0;
  const xs = [...Array(n).keys()]; const mx = mean(xs); const my = mean(s);
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (s[i] - my); den += (xs[i] - mx) ** 2; }
  return den ? num / den : 0;
}
function _features(s) {
  const n = s.length, k = Math.max(1, Math.floor(n / 3));
  const recent = mean(s.slice(-k)), early = mean(s.slice(0, k));
  const growth = early > 0 ? ((recent - early) / early) * 100 : (recent > 0 ? 100 : 0);
  const d1 = []; for (let i = 0; i < n - 1; i++) d1.push(s[i + 1] - s[i]);
  const d2 = []; for (let i = 0; i < d1.length - 1; i++) d2.push(d1[i + 1] - d1[i]);
  return [
    recent, early, mean(s), _slopeLS(s), _slopeLS(s.slice(-Math.max(2, Math.floor(n / 2)))),
    growth, _std(s), Math.max(...s) - Math.min(...s),
    s.indexOf(Math.max(...s)) / (n - 1), d2.length ? mean(d2) : 0,
    early > 0 ? recent / early : 2.0,
  ];
}
function mlLifecycleStage(series) {
  try {
    const x = _features(series); let node = 0;
    while (TREE.children_left[node] !== -1) {
      node = x[TREE.feature[node]] <= TREE.threshold[node]
        ? TREE.children_left[node] : TREE.children_right[node];
    }
    return TREE.classes[TREE.node_class[node]];
  } catch { return null; }
}

async function timedFetch(url, ms = 7000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": UA, "Accept": "application/json" } });
  } finally { clearTimeout(t); }
}

/* ---------- real signal: Wikipedia pageviews ---------- */
const STOP = new Set(["mini", "portable", "best", "cheap", "new", "pro", "max", "plus", "the",
  "for", "with", "and", "set", "kit", "smart", "ultra", "premium", "official", "buy", "online",
  "price", "review", "reviews", "sale", "shop"]);
const words = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w));
function isRelevant(query, title) {
  const qt = new Set(words(query));
  return words(title).some((w) => qt.has(w));
}

async function fetchWikipediaInterest(query, n = 12) {
  // 1) full-text search → candidate article, then keep it only if it is actually relevant
  const su = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=3&format=json`;
  const sr = await timedFetch(su);
  if (!sr.ok) throw new Error("search " + sr.status);
  const sj = await sr.json();
  const hits = sj?.query?.search || [];
  const hit = hits.find((h) => isRelevant(query, h.title));
  const title = hit?.title;
  if (!title) throw new Error("no relevant article");

  // 2) daily pageviews for the last ~12 weeks
  const article = encodeURIComponent(title.replace(/ /g, "_"));
  const end = new Date(), start = new Date();
  start.setUTCDate(start.getUTCDate() - 84);
  const fmt = (d) => `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const pu = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/${article}/daily/${fmt(start)}/${fmt(end)}`;
  const pr = await timedFetch(pu);
  if (!pr.ok) throw new Error("pageviews " + pr.status);
  const pj = await pr.json();
  const daily = (pj.items || []).map((it) => it.views);
  if (daily.length < 14) throw new Error("thin data");

  // 3) resample into n buckets and normalize to 0-100 (relative to peak)
  const size = Math.floor(daily.length / n);
  const buckets = [];
  for (let i = 0; i < n; i++) buckets.push(mean(daily.slice(i * size, (i + 1) * size)));
  const mx = Math.max(...buckets) || 1;
  const series = buckets.map((v) => Math.max(0, Math.min(100, Math.round((v / mx) * 100))));
  return { series, title };
}

/* ---------- sample fallback ---------- */
async function sampleSeries(query, n = 12) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(query.toLowerCase().trim()));
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  let seed = BigInt("0x" + hex);
  const base = Number(30n + (seed % 40n));
  const slope = Number((seed >> 8n) % 7n) - 3;
  let rng = seed;
  const out = [];
  for (let i = 0; i < n; i++) {
    rng = (1103515245n * rng + 12345n) & 0x7fffffffn;
    out.push(Math.max(0, Math.min(100, Math.round(base + slope * i + (Number(rng % 15n) - 7)))));
  }
  return out;
}

/* ---------- scoring ---------- */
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

  let series, source, confidence, matched = null;
  try {
    const w = await fetchWikipediaInterest(q);
    series = w.series; matched = w.title;
    source = "wikipedia_interest"; confidence = "medium";
  } catch (e) {
    series = await sampleSeries(q);
    source = "sample_data"; confidence = "low";
  }

  const score = demandScore(series);
  const stage = mlLifecycleStage(series) || lifecycleStage(series);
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
      { name: "Public interest", value: Math.round(level) },
      { name: "Momentum", value: Math.round(momentum) },
      { name: "Stability", value: Math.round(stability) },
    ],
    reasoning:
      `"${q}" shows a ${direction.toLowerCase()} interest trend (${sign}${growth}% across the window) and sits in the ${stage.toLowerCase()} stage. Demand score ${score}/100 → ${verdict}.` +
      (matched ? ` (signal: Wikipedia interest for "${matched}")` : ""),
    matched_topic: matched,
    confidence,
    evidence: evidence(q),
    data_source: source,
  };
  return new Response(JSON.stringify(result), {
    headers: { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "s-maxage=3600" },
  });
}
