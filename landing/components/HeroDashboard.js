"use client";
import { useId, useState } from "react";

/* ============================================================================
   Hero product mockup — a clean, Shopify-admin-style analytics dashboard.
   Light theme (reads like a real screenshot inside the browser frame).
   All numbers are illustrative — a styled product mockup, not live data.
   ========================================================================== */

/* Shopify-admin-ish light palette */
const INK = "#303030";
const MUTED = "#616161";
const FAINT = "#8a8a8a";
const LINE = "#e3e3e3";
const VIO = "#7c5cff";       // DemandLens brand (primary)
const VIO_DEEP = "#5b3df0";
const SKY = "#2c6ecb";
const POS = "#1a7f4b";       // positive green
const AMBER = "#bf7d14";
const ROSE = "#c9382f";

/* demand index this year vs last (0–100) */
const CUR = [46, 51, 49, 57, 62, 60, 69, 73, 71, 80, 86, 92];
const PREV = [38, 41, 40, 44, 47, 46, 51, 53, 52, 56, 59, 61];
/* GO-verdict rate over time (%) */
const GORATE = [28, 31, 30, 35, 39, 41, 44, 46, 49, 52, 55, 58];
const GOPREV = [22, 24, 25, 27, 29, 31, 32, 34, 35, 37, 39, 40];

/* --- smooth cubic path helper --- */
function smoothPath(data, X, Y) {
  const p = data.map((v, i) => [X(i), Y(v)]);
  return p
    .map((pt, i) => {
      if (!i) return `M${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
      const cx = (p[i - 1][0] + pt[0]) / 2;
      return `C${cx.toFixed(1)},${p[i - 1][1].toFixed(1)} ${cx.toFixed(1)},${pt[1].toFixed(1)} ${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
    })
    .join(" ");
}

/* --- shared card shell --- */
function Card({ title, children, className = "" }) {
  return (
    <div className={`rounded-xl border border-[#e3e3e3] bg-white p-4 shadow-[0_1px_0_rgba(0,0,0,0.03)] ${className}`}>
      <h3 className="text-[13px] font-semibold" style={{ color: INK }}>{title}</h3>
      {children}
    </div>
  );
}

function Delta({ v, up = true }) {
  return (
    <span className="text-[12px] font-semibold" style={{ color: up ? POS : ROSE }}>
      {up ? "↗" : "↘"} {v}
    </span>
  );
}

/* ---- 1 & 2: line chart with dotted comparison (Shopify "over time") ---- */
function LineCard({ title, big, delta, data, prev, accent = VIO, legendA, legendB }) {
  const id = useId().replace(/:/g, "");
  const [hover, setHover] = useState(null);
  const W = 320, H = 130, padL = 4, padT = 10, padB = 18;
  const plotW = W - padL * 2, plotH = H - padT - padB;
  const max = Math.max(...data, ...prev) * 1.1;
  const X = (i) => padL + (i / (data.length - 1)) * plotW;
  const Y = (v) => padT + plotH - (v / max) * plotH;
  const line = smoothPath(data, X, Y);
  const area = `${line} L${X(data.length - 1)},${padT + plotH} L${padL},${padT + plotH} Z`;

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(f * (data.length - 1)))));
  };
  const hx = hover === null ? 0 : (X(hover) / W) * 100;

  return (
    <Card title={title}>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-[22px] font-bold leading-none" style={{ color: INK }}>{big}</span>
        {delta && <Delta v={delta} />}
      </div>
      <div className="relative mt-2 cursor-crosshair" style={{ aspectRatio: "320 / 130" }} onMouseMove={move} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity=".16" />
              <stop offset="100%" stopColor={accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((t) => {
            const y = padT + plotH - t * plotH;
            return <line key={t} x1={padL} x2={W - padL} y1={y} y2={y} stroke={LINE} strokeOpacity={t === 0 ? 1 : 0.6} vectorEffect="non-scaling-stroke" />;
          })}
          <g className="chart-reveal">
            <path d={smoothPath(prev, X, Y)} fill="none" stroke="#c4c4c4" strokeWidth="2" strokeDasharray="1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={area} fill={`url(#f${id})`} />
            <path d={line} fill="none" stroke={accent} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        {hover !== null && (
          <div className="pointer-events-none absolute inset-y-0 w-px" style={{ left: `${hx}%`, background: "rgba(124,92,255,.35)" }} />
        )}
      </div>
      <div className="mt-2 flex items-center gap-4 text-[11px]" style={{ color: FAINT }}>
        <span className="flex items-center gap-1.5"><span className="h-[3px] w-3 rounded-full" style={{ background: accent }} /> {legendA}</span>
        <span className="flex items-center gap-1.5"><span className="h-px w-3" style={{ borderTop: "2px dotted #b0b0b0" }} /> {legendB}</span>
      </div>
    </Card>
  );
}

/* ---- 3: niche funnel (Shopify "conversion rate breakdown") ---- */
const FUNNEL = [
  { k: "Scanned", v: 100, n: "1,240" },
  { k: "Rising", v: 38, n: "471" },
  { k: "GO", v: 23, n: "285" },
  { k: "Strong GO", v: 9, n: "112" },
];
function FunnelCard() {
  const H = 110;
  return (
    <Card title="Niche funnel">
      <p className="mt-0.5 text-[11px]" style={{ color: FAINT }}>From scanned niches to strong buys</p>
      <div className="mt-3 flex items-end gap-2" style={{ height: H }}>
        {FUNNEL.map((s, i) => (
          <div key={s.k} className="flex flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-[11px] font-bold" style={{ color: INK }}>{s.v}%</span>
            <div
              className="w-full rounded-t-md chart-reveal"
              style={{
                height: `${(s.v / 100) * (H - 20)}px`,
                background: `linear-gradient(to bottom, ${i === 0 ? VIO : i === 3 ? VIO_DEEP : "#9a82ff"}, #d9cfff)`,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {FUNNEL.map((s) => (
          <div key={s.k} className="flex-1 text-center">
            <p className="text-[10.5px] font-medium leading-tight" style={{ color: MUTED }}>{s.k}</p>
            <p className="text-[10px]" style={{ color: FAINT }}>{s.n}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---- 4: verdicts by type (Shopify "sessions by device type" donut) ---- */
const VERDICTS = [
  { k: "GO", v: 23, c: VIO },
  { k: "WATCH", v: 11, c: AMBER },
  { k: "AVOID", v: 7, c: ROSE },
];
function DonutCard() {
  const total = VERDICTS.reduce((a, s) => a + s.v, 0);
  const R = 42, C = 2 * Math.PI * R;
  let off = 0;
  return (
    <Card title="Verdicts by type">
      <div className="mt-2 flex items-center gap-4">
        <div className="relative shrink-0" style={{ width: 108, height: 108 }}>
          <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90">
            <circle cx="54" cy="54" r={R} fill="none" stroke="#eee" strokeWidth="13" />
            {VERDICTS.map((s) => {
              const len = (s.v / total) * C;
              const el = (
                <circle key={s.k} cx="54" cy="54" r={R} fill="none" stroke={s.c} strokeWidth="13" strokeLinecap="round"
                  strokeDasharray={`${len - 3} ${C - len + 3}`} strokeDashoffset={-off} />
              );
              off += len;
              return el;
            })}
          </svg>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <p className="text-[20px] font-bold leading-none" style={{ color: INK }}>{total}</p>
              <p className="text-[10px]" style={{ color: FAINT }}>verdicts</p>
            </div>
          </div>
        </div>
        <div className="flex-1 space-y-2">
          {VERDICTS.map((s) => (
            <div key={s.k} className="flex items-center gap-2 text-[12px]">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.c }} />
              <span className="font-medium" style={{ color: INK }}>{s.k}</span>
              <span className="ml-auto" style={{ color: MUTED }}>{s.v}</span>
              <span className="w-10 text-right" style={{ color: FAINT }}>{Math.round((s.v / total) * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/* ---- 5: top rising niches (Shopify "sessions by location" h-bars) ---- */
const RISING = [
  { k: "Stanley tumbler", v: 92, g: "+118%" },
  { k: "Walking pad", v: 78, g: "+74%" },
  { k: "Red light mask", v: 66, g: "+61%" },
  { k: "Collagen coffee", v: 54, g: "+43%" },
  { k: "Magnetic lashes", v: 41, g: "+29%" },
];
function RisingCard() {
  const max = Math.max(...RISING.map((r) => r.v));
  return (
    <Card title="Top rising niches">
      <p className="mt-0.5 text-[11px]" style={{ color: FAINT }}>By YoY interest growth</p>
      <div className="mt-3 space-y-2.5">
        {RISING.map((r) => (
          <div key={r.k}>
            <div className="mb-0.5 flex items-center justify-between text-[11.5px]">
              <span style={{ color: INK }}>{r.k}</span>
              <span className="font-semibold" style={{ color: POS }}>{r.g}</span>
            </div>
            <div className="h-1.5 w-full rounded-full" style={{ background: "#eee" }}>
              <div className="h-full rounded-full chart-reveal" style={{ width: `${(r.v / max) * 100}%`, background: `linear-gradient(90deg, ${VIO_DEEP}, ${VIO})` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---- 6: demand by signal source (Shopify "total sales by social referrer") ---- */
const SOURCES = [
  { k: "Wikipedia pageviews", v: 100, c: VIO },
  { k: "Google autocomplete", v: 72, c: SKY },
  { k: "Marketplace listings", v: 48, c: "#0e9f6e" },
  { k: "Seasonal history", v: 33, c: AMBER },
];
function SourcesCard() {
  const max = Math.max(...SOURCES.map((s) => s.v));
  return (
    <Card title="Demand by signal source">
      <p className="mt-0.5 text-[11px]" style={{ color: FAINT }}>Weight of each evidence feed</p>
      <div className="mt-3 space-y-3">
        {SOURCES.map((s) => (
          <div key={s.k} className="flex items-center gap-3">
            <span className="w-[120px] shrink-0 text-[11.5px]" style={{ color: MUTED }}>{s.k}</span>
            <div className="h-5 flex-1 rounded-md" style={{ background: "#f3f3f4" }}>
              <div className="h-full rounded-md chart-reveal" style={{ width: `${(s.v / max) * 100}%`, background: s.c, opacity: 0.85 }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function HeroDashboard() {
  const [range, setRange] = useState("12m");
  return (
    <div className="bg-[#f3f3f4] p-4 sm:p-5">
      {/* top bar — title + range toggle, like the Shopify analytics header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-[13px] font-semibold" style={{ color: INK }}>Demand overview</p>
          <p className="text-[11px]" style={{ color: FAINT }}>Live public-interest signals · last {range}</p>
        </div>
        <div className="inline-flex rounded-lg border border-[#e3e3e3] bg-white p-0.5 text-[12px]">
          {["7d", "30d", "12m"].map((r) => (
            <button key={r} onClick={() => setRange(r)}
              className="rounded-md px-2.5 py-1 font-medium transition"
              style={range === r ? { background: VIO, color: "#fff" } : { color: MUTED }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 3 × 2 analytics grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <LineCard title="Demand index over time" big="87" delta="12%" data={CUR} prev={PREV} accent={VIO} legendA="This year" legendB="Last year" />
        <LineCard title="GO-verdict rate over time" big="58%" delta="18%" data={GORATE} prev={GOPREV} accent={SKY} legendA="This year" legendB="Last year" />
        <FunnelCard />
        <DonutCard />
        <RisingCard />
        <SourcesCard />
      </div>
    </div>
  );
}
