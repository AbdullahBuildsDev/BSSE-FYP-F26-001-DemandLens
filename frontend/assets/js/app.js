/* ============ DemandLens frontend ============ */
// Local dev → Python backend on :8000. Deployed (Cloudflare) → same-origin /api.
const API_BASE = window.DEMANDLENS_API ??
  (["localhost", "127.0.0.1"].includes(location.hostname) ? "http://localhost:8000" : "");

const $ = (id) => document.getElementById(id);
const form = $("form"), input = $("q"), btn = $("go");
const emptyEl = $("empty"), loadingEl = $("loading"), reportEl = $("report"), errorEl = $("error");
let chart = null;
const LIFECYCLE = ["Emerging", "Growing", "Peaking", "Declining", "Saturated"];

async function pingApi(retry = 1) {
  const s = $("apiStatus");
  try { const r = await fetch(`${API_BASE}/health`); if (!r.ok) throw 0;
    s.className = "tb-status ok"; s.innerHTML = '<span class="dot"></span> API online';
  } catch {
    if (retry > 0) { setTimeout(() => pingApi(retry - 1), 1500); return; }
    s.className = "tb-status down"; s.innerHTML = '<span class="dot"></span> API offline';
  }
}
pingApi();

form.addEventListener("submit", (e) => { e.preventDefault(); analyze(input.value.trim()); });
document.querySelectorAll(".chip").forEach((c) =>
  c.addEventListener("click", () => { input.value = c.dataset.q; analyze(c.dataset.q); }));
$("hamburger").addEventListener("click", () => $("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-item").forEach((n) =>
  n.addEventListener("click", (e) => {
    if (n.dataset.view !== "demand") { e.preventDefault(); toast("This service is coming soon."); return; }
    document.querySelectorAll(".nav-item").forEach((x) => x.classList.remove("active"));
    n.classList.add("active"); $("sidebar").classList.remove("open");
  }));

async function analyze(q) {
  if (!q || q.length < 2) return;
  btn.disabled = true;
  emptyEl.classList.add("hidden"); reportEl.classList.add("hidden"); errorEl.classList.add("hidden");
  loadingEl.classList.remove("hidden");
  try {
    const res = await fetch(`${API_BASE}/api/demand?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    render(await res.json()); pingApi();
  } catch {
    loadingEl.classList.add("hidden"); errorEl.classList.remove("hidden");
    errorEl.innerHTML = `Couldn't reach the DemandLens API. Start the backend: <code>uvicorn app.main:app</code> (expected at <code>${API_BASE || location.origin}</code>).`;
    $("apiStatus").className = "tb-status down"; $("apiStatus").innerHTML = '<span class="dot"></span> API offline';
  } finally { btn.disabled = false; }
}

function render(d) {
  loadingEl.classList.add("hidden");
  const stageIdx = LIFECYCLE.indexOf(d.lifecycle_stage);
  const gc = d.growth_rate_pct > 0 ? "pos" : d.growth_rate_pct < 0 ? "neg" : "";
  const gsign = d.growth_rate_pct > 0 ? "+" : "";
  const src = { google_trends: "Google Trends (live)", wikipedia_interest: "Wikipedia interest (live)" }[d.data_source] || "sample data";
  const confNote = {
    high: "Backed by live data across the full window.",
    medium: d.matched_topic
      ? `Live public-interest signal (Wikipedia: "${d.matched_topic}"). A keyed Google Trends source can be added for production.`
      : "Live public-interest signal — treat as directional.",
    low: "No live match for this exact term — showing a sample curve. Try a broader product/brand name.",
  }[d.confidence] || "";

  const kpi = (icon, k, v, sub, cls = "") =>
    `<div class="kpi col-3"><div class="k"><span class="ki">${icon}</span>${k}</div>
      <div class="v ${cls}">${v}</div>${sub ? `<div class="sub">${sub}</div>` : ""}</div>`;

  reportEl.innerHTML = `
    <div class="hero ${d.verdict}">
      <div class="ring" style="--val:${d.demand_score}"><div class="rv"><b>${d.demand_score}</b><small>/100</small></div></div>
      <div class="hero-body">
        <div class="hero-top">
          <span class="hero-q">${esc(d.query)}</span>
          <span class="v-pill">${d.verdict}</span>
          <span class="delta">${gsign}${d.growth_rate_pct}% growth</span>
        </div>
        <div class="hero-r">${esc(d.reasoning)}</div>
      </div>
    </div>

    ${kpi("◎", "Demand score", `${d.demand_score}<small>/100</small>`, "weighted signals")}
    ${kpi("◴", "Lifecycle", d.lifecycle_stage, "current stage")}
    ${kpi("↗", "Trend", d.trend_direction, "search direction")}
    ${kpi("%", "Growth", `${gsign}${d.growth_rate_pct}%`, "over the window", gc)}

    <div class="widget col-8">
      <div class="w-head"><h3>Search interest — last 12 weeks</h3><span class="w-dots">•••</span></div>
      <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
    </div>

    <div class="widget col-4">
      <div class="w-head"><h3>Signal breakdown</h3></div>
      <div class="bars">
        ${d.signal_breakdown.map((b) => `
          <div class="bar-row"><div class="bl"><span>${esc(b.name)}</span><b>${b.value}</b></div>
            <div class="track"><span style="width:${b.value}%"></span></div></div>`).join("")}
      </div>
    </div>

    <div class="widget col-7">
      <div class="w-head"><h3>Lifecycle stage</h3></div>
      <div class="life">
        ${LIFECYCLE.map((s, i) => `<div class="stage ${i === stageIdx ? "on" : i < stageIdx ? "done" : ""}">
          <div class="bar"></div><div class="lbl">${s}</div></div>`).join("")}
      </div>
    </div>

    <div class="widget col-5">
      <div class="w-head"><h3>Confidence</h3></div>
      <div class="conf-big"><span class="conf-badge ${d.confidence}">${d.confidence}</span>
        <span style="font-size:12.5px;color:var(--muted)">data source: ${src}</span></div>
      <div class="conf-note">${confNote}</div>
    </div>

    <div class="widget col-12">
      <div class="w-head"><h3>Evidence — check it yourself</h3></div>
      <div class="ev-grid">
        ${d.evidence.map((e) => `<a class="ev" href="${e.url}" target="_blank" rel="noopener">
          <div class="ev-ic">${esc(e.source[0])}</div>
          <div><div class="ev-s">${esc(e.source)}</div><div class="ev-l">${esc(e.label)}</div></div>
          <div class="ev-go">↗</div></a>`).join("")}
      </div>
    </div>`;
  reportEl.classList.remove("hidden");
  drawChart(d.interest_series);
}

function drawChart(series) {
  const ctx = $("trendChart").getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 250);
  g.addColorStop(0, "rgba(13,148,136,.26)"); g.addColorStop(1, "rgba(13,148,136,0)");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "line",
    data: { labels: series.map((_, i) => `W${i + 1}`),
      datasets: [{ data: series, borderColor: "#0D9488", borderWidth: 2.5, backgroundColor: g, fill: true,
        tension: .38, pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: "#0D9488" }] },
    options: { responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#0F172A", padding: 10,
        callbacks: { title: (t) => `Week ${t[0].dataIndex + 1}`, label: (c) => `Interest: ${c.parsed.y}` } } },
      scales: { y: { beginAtZero: true, max: 100, grid: { color: "#EDF0F4" }, ticks: { color: "#93A1B5", stepSize: 25 } },
        x: { grid: { display: false }, ticks: { color: "#93A1B5", maxRotation: 0 } } } },
  });
}

function esc(s) { return String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t);
    Object.assign(t.style, { position: "fixed", bottom: "24px", left: "50%", transform: "translateX(-50%)",
      background: "#0F172A", color: "#fff", padding: "11px 20px", borderRadius: "999px", fontSize: "14px",
      zIndex: 99, boxShadow: "0 8px 24px rgba(0,0,0,.2)", transition: "opacity .3s" }); }
  t.textContent = msg; t.style.opacity = "1"; clearTimeout(t._h); t._h = setTimeout(() => (t.style.opacity = "0"), 2200);
}
