/* ============ DemandLens frontend ============ */
const API_BASE = window.DEMANDLENS_API || "http://localhost:8000";

const $ = (id) => document.getElementById(id);
const form = $("form"), input = $("q"), btn = $("go");
const emptyEl = $("empty"), loadingEl = $("loading"), reportEl = $("report"), errorEl = $("error");
let chart = null;

const LIFECYCLE = ["Emerging", "Growing", "Peaking", "Declining", "Saturated"];

/* ---- API health indicator ---- */
async function pingApi() {
  const s = $("apiStatus");
  try {
    const r = await fetch(`${API_BASE}/health`);
    if (!r.ok) throw 0;
    s.className = "tb-status ok"; s.innerHTML = '<span class="dot"></span> API online';
  } catch {
    s.className = "tb-status down"; s.innerHTML = '<span class="dot"></span> API offline';
  }
}
pingApi();

/* ---- events ---- */
form.addEventListener("submit", (e) => { e.preventDefault(); analyze(input.value.trim()); });
document.querySelectorAll(".chip").forEach((c) =>
  c.addEventListener("click", () => { input.value = c.dataset.q; analyze(c.dataset.q); })
);
$("hamburger").addEventListener("click", () => $("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-item").forEach((n) =>
  n.addEventListener("click", (e) => {
    if (n.dataset.view !== "demand") { e.preventDefault(); toast("This service is coming soon."); return; }
    document.querySelectorAll(".nav-item").forEach((x) => x.classList.remove("active"));
    n.classList.add("active"); $("sidebar").classList.remove("open");
  })
);

/* ---- analyze ---- */
async function analyze(q) {
  if (!q || q.length < 2) return;
  btn.disabled = true;
  emptyEl.classList.add("hidden"); reportEl.classList.add("hidden"); errorEl.classList.add("hidden");
  loadingEl.classList.remove("hidden");
  try {
    const res = await fetch(`${API_BASE}/api/demand?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    pingApi();
    render(data);
  } catch (err) {
    loadingEl.classList.add("hidden");
    errorEl.classList.remove("hidden");
    errorEl.innerHTML =
      `Couldn't reach the DemandLens API. Start the backend: <code>uvicorn app.main:app</code> ` +
      `(expected at <code>${API_BASE}</code>).`;
    $("apiStatus").className = "tb-status down";
    $("apiStatus").innerHTML = '<span class="dot"></span> API offline';
  } finally {
    btn.disabled = false;
  }
}

/* ---- render ---- */
function render(d) {
  loadingEl.classList.add("hidden");
  const stageIdx = LIFECYCLE.indexOf(d.lifecycle_stage);
  const growthCls = d.growth_rate_pct > 0 ? "pos" : d.growth_rate_pct < 0 ? "neg" : "";
  const sourceLbl = d.data_source === "google_trends" ? "Google Trends (live)" : "sample data";

  reportEl.innerHTML = `
    <div class="banner ${d.verdict}">
      <div class="gauge" style="--val:${d.demand_score}"><div class="num">${d.demand_score}</div></div>
      <div class="b-text">
        <div class="b-q">${esc(d.query)}</div>
        <div class="b-r">${esc(d.reasoning)}</div>
      </div>
      <div class="verdict-pill">${d.verdict}</div>
    </div>

    <div class="kpis">
      <div class="kpi"><div class="k">Demand score</div><div class="v">${d.demand_score}<span style="font-size:13px;color:var(--faint)">/100</span></div></div>
      <div class="kpi"><div class="k">Lifecycle</div><div class="v">${d.lifecycle_stage}</div></div>
      <div class="kpi"><div class="k">Trend</div><div class="v">${d.trend_direction}</div></div>
      <div class="kpi"><div class="k">Growth</div><div class="v ${growthCls}">${d.growth_rate_pct > 0 ? "+" : ""}${d.growth_rate_pct}%</div><div class="sub">over the window</div></div>
    </div>

    <div class="card">
      <h3>Search interest (last 12 weeks)</h3>
      <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
    </div>

    <div class="card">
      <h3>Lifecycle stage</h3>
      <div class="life">
        ${LIFECYCLE.map((s, i) => `
          <div class="stage ${i === stageIdx ? "on" : i < stageIdx ? "done" : ""}">
            <div class="bar"></div><div class="lbl">${s}</div>
          </div>`).join("")}
      </div>
    </div>

    <div class="insight">
      <b>Verdict — ${d.verdict}.</b> ${esc(d.reasoning)}
      <div class="conf-row">Confidence: <span class="conf-badge ${d.confidence}">${d.confidence}</span>
        <span>· data source: ${sourceLbl}</span></div>
    </div>

    <div class="card evidence">
      <h3>Evidence — check it yourself</h3>
      <div class="ev-grid">
        ${d.evidence.map((e) => `
          <a class="ev" href="${e.url}" target="_blank" rel="noopener">
            <div class="ev-ic">${esc(e.source[0])}</div>
            <div><div class="ev-s">${esc(e.source)}</div><div class="ev-l">${esc(e.label)}</div></div>
            <div class="ev-go">↗</div>
          </a>`).join("")}
      </div>
    </div>`;
  reportEl.classList.remove("hidden");
  drawChart(d.interest_series);
}

/* ---- chart ---- */
function drawChart(series) {
  const ctx = $("trendChart").getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 220);
  grad.addColorStop(0, "rgba(13,148,136,.28)");
  grad.addColorStop(1, "rgba(13,148,136,0)");
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: series.map((_, i) => `W${i + 1}`),
      datasets: [{
        data: series, borderColor: "#0D9488", borderWidth: 2.5,
        backgroundColor: grad, fill: true, tension: .38,
        pointRadius: 0, pointHoverRadius: 5, pointHoverBackgroundColor: "#0D9488",
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: "#17233A", padding: 10,
        callbacks: { title: (t) => `Week ${t[0].dataIndex + 1}`, label: (c) => `Interest: ${c.parsed.y}` } } },
      scales: {
        y: { beginAtZero: true, max: 100, grid: { color: "#EEF1F4" }, ticks: { color: "#94A3B8", stepSize: 25 } },
        x: { grid: { display: false }, ticks: { color: "#94A3B8", maxRotation: 0 } },
      },
    },
  });
}

/* ---- helpers ---- */
function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t);
    Object.assign(t.style, { position: "fixed", bottom: "24px", left: "50%", transform: "translateX(-50%)",
      background: "#17233A", color: "#fff", padding: "11px 20px", borderRadius: "999px", fontSize: "14px",
      zIndex: 99, boxShadow: "0 8px 24px rgba(0,0,0,.2)", transition: "opacity .3s" }); }
  t.textContent = msg; t.style.opacity = "1";
  clearTimeout(t._h); t._h = setTimeout(() => (t.style.opacity = "0"), 2200);
}
