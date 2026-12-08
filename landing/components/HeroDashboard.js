"use client";
import { useId, useState } from "react";

/* Dark-theme palette (bright enough on #131316 / #0b0b0c) */
const VIOLET = "#7c5cff";
const SKY = "#38bdf8";
const EMERALD = "#34d399";
const AMBER = "#fbbf24";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* demand index — illustrative product UI (this is a styled app mockup) */
const CUR = [46, 51, 49, 57, 62, 60, 69, 73, 71, 80, 86, 92];
const PREV = [38, 41, 40, 44, 47, 46, 51, 53, 52, 56, 59, 61];
/* monthly demand volume (same 0–100 scale) shown as gradient columns */
const VOL = [40, 47, 44, 52, 58, 54, 63, 70, 66, 74, 81, 88];

/* ---- tiny sparkline for the stat chips ---- */
function Spark({ data, color, w = 90, h = 26 }) {
  const id = useId().replace(/:/g, "");
  const max = Math.max(...data), min = Math.min(...data), span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - min) / span) * (h - 4) - 2]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-7 w-full">
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={`url(#s${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---- the centerpiece: a big, smooth, gradient area chart (Shopify-analytics feel) ---- */
function DemandChart() {
  const id = useId().replace(/:/g, "");
  const [hover, setHover] = useState(null);
  const W = 680, H = 250, padL = 30, padT = 12, padB = 26;
  const plotW = W - padL, plotH = H - padT - padB;
  const max = Math.max(...CUR, ...PREV) * 1.08;
  const X = (i) => padL + (i / (CUR.length - 1)) * plotW;
  const Y = (v) => padT + plotH - (v / max) * plotH;

  const smooth = (d) => {
    const p = d.map((v, i) => [X(i), Y(v)]);
    return p.map((pt, i) => {
      if (!i) return `M${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
      const cx = (p[i - 1][0] + pt[0]) / 2;
      return `C${cx.toFixed(1)},${p[i - 1][1].toFixed(1)} ${cx.toFixed(1)},${pt[1].toFixed(1)} ${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
    }).join(" ");
  };
  const curLine = smooth(CUR);
  const area = `${curLine} L${X(CUR.length - 1)},${padT + plotH} L${padL},${padT + plotH} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const baseY = padT + plotH;
  const slot = plotW / (CUR.length - 1);
  const barW = Math.min(slot * 0.46, 20);

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(CUR.length - 1, Math.round(f * (CUR.length - 1)))));
  };
  const hx = hover === null ? 0 : (X(hover) / W) * 100;
  const hy = hover === null ? 0 : (Y(CUR[hover]) / H) * 100;

  return (
    <div>
      <div className="relative cursor-crosshair" style={{ aspectRatio: "680 / 250" }} onMouseMove={move} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`fill${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={VIOLET} stopOpacity=".40" />
              <stop offset="55%" stopColor={VIOLET} stopOpacity=".12" />
              <stop offset="100%" stopColor={VIOLET} stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`stroke${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={SKY} />
              <stop offset="55%" stopColor={VIOLET} />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
            <filter id={`glow${id}`} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="5" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <linearGradient id={`bar${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={VIOLET} stopOpacity=".55" />
              <stop offset="100%" stopColor={VIOLET} stopOpacity=".06" />
            </linearGradient>
          </defs>

          {/* horizontal gridlines + y labels */}
          {ticks.map((t) => {
            const y = padT + plotH - t * plotH;
            return (
              <g key={t}>
                <line x1={padL} x2={W} y1={y} y2={y} stroke="#ffffff" strokeOpacity={t === 0 ? ".12" : ".05"} vectorEffect="non-scaling-stroke" />
                <text x={padL - 8} y={y + 3} textAnchor="end" className="fill-zinc-500" style={{ fontSize: 10 }}>{Math.round(t * max)}</text>
              </g>
            );
          })}

          {/* monthly demand volume — gradient columns */}
          <g className="chart-reveal">
            {VOL.map((v, i) => {
              const y = Y(v);
              return <rect key={i} x={X(i) - barW / 2} y={y} width={barW} height={Math.max(0, baseY - y)} rx="3" fill={`url(#bar${id})`} />;
            })}
          </g>

          <g className="chart-reveal">
            {/* last year — muted dashed */}
            <path d={smooth(PREV)} fill="none" stroke="#6b7280" strokeWidth="2" strokeDasharray="5 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            {/* this year — gradient filled + glowing gradient stroke */}
            <path d={area} fill={`url(#fill${id})`} />
            <path d={curLine} fill="none" stroke={`url(#stroke${id})`} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" filter={`url(#glow${id})`} />
          </g>
        </svg>

        {hover !== null && (
          <>
            <div className="pointer-events-none absolute inset-y-0 w-px" style={{ left: `${hx}%`, background: "linear-gradient(to bottom, rgba(124,92,255,.6), transparent)" }} />
            <div className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" style={{ left: `${hx}%`, top: `${hy}%`, background: VIOLET, boxShadow: "0 0 16px rgba(124,92,255,.9)" }} />
            <div className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-ink/95 px-3 py-1.5 text-xs shadow-xl backdrop-blur" style={{ left: `${Math.min(86, Math.max(14, hx))}%` }}>
              <span className="text-muted">{MONTHS[hover]}</span> · <b className="text-white">{CUR[hover]}</b>
              <span className="ml-1.5 text-emerald-400">+{CUR[hover] - PREV[hover]}</span>
            </div>
          </>
        )}
      </div>

      <div className="mt-1 flex justify-between px-[30px] text-[10px] text-muted">
        {MONTHS.map((l) => <span key={l}>{l[0]}</span>)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-muted">
        <span className="flex items-center gap-1.5"><span className="h-1.5 w-4 rounded-full" style={{ background: `linear-gradient(90deg, ${SKY}, ${VIOLET})` }} /> Index trend</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-2.5 rounded-sm" style={{ background: `linear-gradient(to bottom, ${VIOLET}, rgba(124,92,255,.15))` }} /> Monthly demand</span>
        <span className="flex items-center gap-1.5"><span className="h-px w-4" style={{ borderTop: "2px dashed #6b7280" }} /> Last year</span>
      </div>
    </div>
  );
}

/* ---- a clean stat chip ---- */
function Chip({ label, value, delta, up = true, color, data }) {
  return (
    <div className="rounded-xl border border-line bg-ink/60 p-3.5">
      <p className="text-[11px] uppercase tracking-wide text-muted">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <div>
          <p className="text-xl font-semibold leading-none">{value}</p>
          {delta && <p className={`mt-1 text-[11px] font-medium ${up ? "text-emerald-400" : "text-rose-400"}`}>{up ? "▲" : "▼"} {delta}</p>}
        </div>
        <div className="w-20 shrink-0"><Spark data={data} color={color} /></div>
      </div>
    </div>
  );
}

export default function HeroDashboard() {
  const [range, setRange] = useState("12m");
  return (
    <div className="p-4 sm:p-6">
      <div className="rounded-2xl border border-line bg-gradient-to-b from-white/[0.04] to-transparent p-5 sm:p-6">
        {/* header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-zinc-300">Demand index</p>
            <div className="mt-1.5 flex items-end gap-3">
              <span className="text-4xl font-semibold leading-none tracking-tight">87</span>
              <span className="mb-0.5 inline-flex items-center gap-1 rounded-full bg-emerald-400/12 px-2 py-0.5 text-xs font-medium text-emerald-400">▲ 12% vs last year</span>
            </div>
            <p className="mt-2 text-xs text-muted">Weighted score from 48 months of real public interest · hover to explore</p>
          </div>
          <div className="inline-flex rounded-lg border border-line bg-ink/60 p-0.5 text-xs">
            {["7d", "30d", "12m"].map((r) => (
              <button key={r} onClick={() => setRange(r)} className={`rounded-md px-3 py-1.5 font-medium transition ${range === r ? "bg-brand text-white" : "text-muted hover:text-white"}`}>{r}</button>
            ))}
          </div>
        </div>

        {/* centerpiece chart */}
        <div className="mt-5">
          <DemandChart />
        </div>
      </div>

      {/* supporting stat chips — airy, one clean row */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Chip label="Rising niches" value="24" delta="8 this week" up color={EMERALD} data={[10, 12, 11, 14, 16, 15, 18, 19, 20, 21, 23, 24]} />
        <Chip label="Avg YoY growth" value="+41%" delta="6 pts" up color={SKY} data={[22, 25, 24, 28, 30, 33, 35, 34, 38, 39, 40, 41]} />
        <Chip label="GO verdicts" value="14" delta="of 24 scanned" up color={AMBER} data={[6, 7, 7, 9, 10, 10, 11, 12, 12, 13, 13, 14]} />
      </div>
    </div>
  );
}
