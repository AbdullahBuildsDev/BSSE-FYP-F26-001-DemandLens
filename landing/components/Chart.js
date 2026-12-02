"use client";
import { useId, useState } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Chart({ data, labels = MONTHS, height = 220 }) {
  const id = useId().replace(/:/g, "");
  const [hover, setHover] = useState(null);
  const W = 600, H = 200;
  const max = Math.max(...data) * 1.12;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - (v / max) * H]);
  const line = pts.map((p, i) => {
    if (!i) return `M${p[0]},${p[1]}`;
    const c = (pts[i - 1][0] + p[0]) / 2;
    return `C${c},${pts[i - 1][1]} ${c},${p[1]} ${p[0]},${p[1]}`;
  }).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = (e.clientX - r.left) / r.width;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(f * (data.length - 1)))));
  };
  const px = hover === null ? 0 : (pts[hover][0] / W) * 100;
  const py = hover === null ? 0 : (pts[hover][1] / H) * 100;
  const names = labels.slice(0, data.length);

  return (
    <div>
      <div className="relative cursor-crosshair" style={{ height }} onMouseMove={move} onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart-reveal absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c5cff" stopOpacity=".5" /><stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5b3fd6" /><stop offset="100%" stopColor="#b9a6ff" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#2a2a33" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={area} fill={`url(#a${id})`} />
          <path d={line} fill="none" stroke={`url(#l${id})`} strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {hover !== null && (
          <>
            <div className="pointer-events-none absolute inset-y-0 w-px bg-brand/50" style={{ left: `${px}%` }} />
            <div className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand shadow-[0_0_14px_#7c5cff]" style={{ left: `${px}%`, top: `${py}%` }} />
            <div className="pointer-events-none absolute top-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-ink/95 px-2.5 py-1 text-xs shadow-lg"
              style={{ left: `${Math.min(88, Math.max(12, px))}%` }}>
              <span className="text-muted">{names[hover]}</span> <b>{data[hover]}</b>
            </div>
          </>
        )}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-muted">{names.map((l) => <span key={l}>{l}</span>)}</div>
    </div>
  );
}
