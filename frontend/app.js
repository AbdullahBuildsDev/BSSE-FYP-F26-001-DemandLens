// DemandLens frontend — talks to the FastAPI backend.
// Change this if your backend runs elsewhere.
const API_BASE = "http://localhost:8000";

const form = document.getElementById("form");
const input = document.getElementById("q");
const btn = document.getElementById("go");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  analyze(input.value.trim());
});

document.querySelectorAll(".chip").forEach((c) =>
  c.addEventListener("click", () => {
    input.value = c.dataset.q;
    analyze(c.dataset.q);
  })
);

async function analyze(q) {
  if (!q || q.length < 2) return;
  btn.disabled = true;
  statusEl.textContent = "Analyzing market signals…";
  resultEl.classList.add("hidden");
  try {
    const res = await fetch(`${API_BASE}/api/demand?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    render(data);
    statusEl.textContent = "";
  } catch (err) {
    statusEl.textContent =
      "Could not reach the API. Start the backend: `uvicorn app.main:app` (http://localhost:8000).";
  } finally {
    btn.disabled = false;
  }
}

function sparkline(series) {
  const w = 100, h = 100, max = Math.max(...series), min = Math.min(...series);
  const span = max - min || 1;
  const pts = series.map((v, i) => {
    const x = (i / (series.length - 1)) * w;
    const y = h - ((v - min) / span) * h;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <polyline fill="none" stroke="#0D9488" stroke-width="2.5" points="${pts.join(" ")}"/>
  </svg>`;
}

function render(d) {
  const confColor = { high: "#0D9488", medium: "#BA7517", low: "#A32D2D" }[d.confidence] || "#64748B";
  const ev = d.evidence
    .map(
      (e) => `<a class="ev" href="${e.url}" target="_blank" rel="noopener">
        <div class="s">${e.source}</div><div class="l">${e.label}</div></a>`
    )
    .join("");

  resultEl.innerHTML = `
    <div class="card">
      <div class="top">
        <div class="query">${escapeHtml(d.query)}</div>
        <div class="verdict ${d.verdict}">${d.verdict}</div>
      </div>

      <div class="score-wrap">
        <div class="gauge" style="--val:${d.demand_score}"><div class="num">${d.demand_score}</div></div>
        <div>
          <div style="font-weight:600">Demand score</div>
          <div style="color:var(--muted);font-size:14px">out of 100</div>
        </div>
      </div>
      ${sparkline(d.interest_series)}

      <div class="metrics">
        <div class="metric"><div class="k">Lifecycle</div><div class="v">${d.lifecycle_stage}</div></div>
        <div class="metric"><div class="k">Trend</div><div class="v">${d.trend_direction}</div></div>
        <div class="metric"><div class="k">Growth</div><div class="v">${d.growth_rate_pct > 0 ? "+" : ""}${d.growth_rate_pct}%</div></div>
      </div>

      <div class="reason">${escapeHtml(d.reasoning)}</div>
      <div class="conf">Confidence: <b style="color:${confColor}">${d.confidence}</b>
        &nbsp;·&nbsp; data source: ${d.data_source === "google_trends" ? "Google Trends (live)" : "sample data"}</div>

      <div class="evidence">
        <h3>Evidence — check it yourself</h3>
        <div class="ev-links">${ev}</div>
      </div>
    </div>`;
  resultEl.classList.remove("hidden");
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}
