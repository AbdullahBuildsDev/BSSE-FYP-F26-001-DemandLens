// Demo only: builds a repeatable fake report from the text until the real backend is connected.
export function demoReport(q) {
  let h = 0;
  for (const c of q.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 9973;
  const score = 35 + (h % 61);
  const verdict = score >= 70 ? "GO" : score >= 50 ? "WATCH" : "AVOID";
  const trendUp = score >= 50;
  const bars = Array.from({ length: 12 }, (_, i) => {
    const base = trendUp ? 30 + i * (score - 25) / 11 : 75 - i * (80 - score) / 11;
    return Math.max(8, Math.round(base + ((h * (i + 3)) % 14) - 7));
  });
  const src = ["Search demand", "Trends", "Competitor ads", "Buyer conversations"].map((n, i) => [n, 30 + ((h * (i + 5)) % 65)]);
  return { q, score, verdict, bars, src };
}
