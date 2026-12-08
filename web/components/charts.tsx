"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

// ECharts only runs client-side (needs DOM) — load with SSR off for static export.
const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

/* ----------------------------------------------------------------------------
 * Brand tokens (mirror app/globals.css so ECharts matches the design system)
 * ------------------------------------------------------------------------- */
export const C = {
  primary: "#7c3aed",
  primaryDark: "#6d28d9",
  primarySoft: "#efeafe",
  ink: "#141221",
  muted: "#5f5b70",
  faint: "#9b96ad",
  line: "#ebe8f3",
  surface: "#ffffff",
  surface2: "#f6f4fb",
  go: "#16a34a",
  watch: "#c9820a",
  avoid: "#e0443b",
  grid: "#f0edf8",
};

const verdictColor = (v?: string) =>
  v === "GO" ? C.go : v === "AVOID" ? C.avoid : v === "WATCH" ? C.watch : C.primary;

// Categorical palette — validated CVD-safe, fixed order (dataviz skill).
// node scripts/validate_palette.js → ALL CHECKS PASS (light). Never cycled; max 8 slots.
export const CAT = [
  "#7c3aed", "#ea580c", "#0891b2", "#dc2626",
  "#059669", "#2563eb", "#ca8a04", "#db2777",
];

// Named accents so each chart gets its own hue (dashboard isn't mono-purple).
export const HUE = {
  violet: "#7c3aed",
  blue: "#2563eb",
  cyan: "#0891b2",
  green: "#059669",
  amber: "#d97706",
  orange: "#ea580c",
  red: "#dc2626",
  pink: "#db2777",
} as const;

// hex → rgba (for soft gradient fills derived from a solid series color).
function rgba(hex: string, a: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
// Stable color for a category by its position in the full (unfiltered) list,
// so filtering never repaints survivors (color follows entity, not rank).
export const catColor = (cat: string, all: string[]) => {
  const i = all.indexOf(cat);
  return CAT[(i < 0 ? 0 : i) % CAT.length];
};

const tooltipBase = {
  backgroundColor: "#141221",
  borderWidth: 0,
  textStyle: { color: "#fff", fontSize: 12 },
  padding: [8, 12] as [number, number],
  extraCssText: "border-radius:10px;box-shadow:0 8px 24px rgba(15,27,45,.18);",
};

const EASE = "cubicOut";
const DUR = 1100;

/* ----------------------------------------------------------------------------
 * CountUp — animated number (Framer-free, rAF based, ease-out)
 * ------------------------------------------------------------------------- */
export function CountUp({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1100,
  className = "",
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number>(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = ref.current;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      const cur = from + (value - from) * eased;
      setDisplay(cur);
      if (t < 1) raf = requestAnimationFrame(tick);
      else ref.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return (
    <span className={className}>
      {prefix}
      {display.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

/* ----------------------------------------------------------------------------
 * DemandGauge — animated radial gauge (0-100), colored by verdict
 * ------------------------------------------------------------------------- */
export function DemandGauge({
  value,
  verdict,
  height = 220,
  onDark = false,
}: {
  value: number;
  verdict?: string;
  height?: number;
  onDark?: boolean;
}) {
  const col = onDark ? "#ffffff" : verdictColor(verdict);
  const track = onDark ? "rgba(255,255,255,0.22)" : C.surface2;
  const detailColor = onDark ? "#ffffff" : C.ink;
  const option = {
    animationDuration: DUR,
    animationEasing: EASE,
    series: [
      {
        type: "gauge",
        startAngle: 210,
        endAngle: -30,
        min: 0,
        max: 100,
        radius: "100%",
        center: ["50%", "58%"],
        progress: { show: true, width: 12, roundCap: true, itemStyle: { color: col } },
        axisLine: { lineStyle: { width: 12, color: [[1, track]] } },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        anchor: { show: false },
        title: { show: false },
        detail: {
          valueAnimation: true,
          offsetCenter: [0, "0%"],
          fontSize: onDark ? 34 : 44,
          fontWeight: 800,
          color: detailColor,
          formatter: "{value}",
        },
        data: [{ value: Math.round(value) }],
      },
    ],
  };
  return <ReactECharts option={option} style={{ height }} opts={{ renderer: "svg" }} notMerge />;
}

/* ----------------------------------------------------------------------------
 * TrendArea — smooth area, gradient fill, crosshair tooltip, animated draw
 * ------------------------------------------------------------------------- */
export function TrendArea({
  labels,
  values,
  height = 250,
  name = "Interest",
  color = HUE.blue,
}: {
  labels: string[];
  values: number[];
  height?: number;
  name?: string;
  color?: string;
}) {
  const option = {
    animationDuration: DUR,
    animationEasing: EASE,
    grid: { top: 12, right: 14, bottom: 26, left: 34 },
    tooltip: {
      trigger: "axis",
      ...tooltipBase,
      axisPointer: { type: "line", lineStyle: { color, width: 1, type: "dashed" } },
    },
    xAxis: {
      type: "category",
      data: labels,
      boundaryGap: false,
      axisLine: { lineStyle: { color: C.line } },
      axisTick: { show: false },
      axisLabel: { color: C.faint, fontSize: 11, hideOverlap: true },
    },
    yAxis: {
      type: "value",
      min: 0,
      max: 100,
      splitLine: { lineStyle: { color: C.grid } },
      axisLabel: { color: C.faint, fontSize: 11 },
    },
    series: [
      {
        name,
        type: "line",
        smooth: true,
        symbol: "none",
        lineStyle: { width: 2.5, color },
        areaStyle: {
          color: {
            type: "linear",
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: rgba(color, 0.28) },
              { offset: 1, color: rgba(color, 0) },
            ],
          },
        },
        data: values,
      },
    ],
  };
  return <ReactECharts option={option} style={{ height }} opts={{ renderer: "svg" }} notMerge />;
}

/* ----------------------------------------------------------------------------
 * YoYChart — this year vs last year, two smooth lines
 * ------------------------------------------------------------------------- */
export function YoYChart({
  labels,
  cur,
  prev,
  height = 216,
}: {
  labels: string[];
  cur: number[];
  prev: number[];
  height?: number;
}) {
  const option = {
    animationDuration: DUR,
    animationEasing: EASE,
    grid: { top: 30, right: 14, bottom: 24, left: 34 },
    legend: { top: 0, right: 0, icon: "roundRect", itemWidth: 12, itemHeight: 4, textStyle: { color: C.muted, fontSize: 12 } },
    tooltip: { trigger: "axis", ...tooltipBase },
    xAxis: {
      type: "category",
      data: labels,
      boundaryGap: false,
      axisLine: { lineStyle: { color: C.line } },
      axisTick: { show: false },
      axisLabel: { color: C.faint, fontSize: 11, hideOverlap: true },
    },
    yAxis: { type: "value", min: 0, max: 100, splitLine: { lineStyle: { color: C.grid } }, axisLabel: { color: C.faint, fontSize: 11 } },
    color: [C.faint, HUE.violet],
    series: [
      { name: "Last year", type: "line", smooth: true, symbol: "none", itemStyle: { color: C.faint }, lineStyle: { width: 2, color: C.faint, type: "dashed" }, data: prev },
      {
        name: "This year",
        type: "line",
        smooth: true,
        symbol: "none",
        itemStyle: { color: HUE.violet },
        lineStyle: { width: 2.5, color: HUE.violet },
        areaStyle: {
          color: {
            type: "linear", x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: rgba(HUE.violet, 0.18) },
              { offset: 1, color: rgba(HUE.violet, 0) },
            ],
          },
        },
        data: cur,
      },
    ],
  };
  return <ReactECharts option={option} style={{ height }} opts={{ renderer: "svg" }} notMerge />;
}

/* ----------------------------------------------------------------------------
 * SeasonHeatmap — 12-month calendar heatmap (sequential violet), peak marked
 * ------------------------------------------------------------------------- */
export function SeasonHeatmap({ values, height = 150 }: { values: number[]; height?: number }) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const data = values.map((v, i) => [i, 0, Math.round(v)]);
  const max = Math.max(...values, 1);
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        grid: { top: 8, right: 10, bottom: 56, left: 10, height: 40 },
        tooltip: {
          ...tooltipBase,
          formatter: (p: { data: [number, number, number] }) => `${months[p.data[0]]}: ${p.data[2]}/100`,
        },
        xAxis: {
          type: "category",
          data: months,
          splitArea: { show: false },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: C.faint, fontSize: 10 },
        },
        yAxis: { type: "category", data: [""], axisLine: { show: false }, axisTick: { show: false }, axisLabel: { show: false } },
        visualMap: {
          min: 0,
          max,
          calculable: false,
          orient: "horizontal",
          left: "center",
          bottom: 4,
          itemWidth: 12,
          itemHeight: 90,
          text: ["Hot", "Cool"],
          textStyle: { color: C.faint, fontSize: 10 },
          // single-hue orange sequential, light → dark = cool → hot months
          inRange: { color: ["#ffedd5", "#fdba74", "#f97316", "#c2410c"] },
        },
        series: [
          {
            type: "heatmap",
            data,
            label: { show: true, color: C.ink, fontSize: 10, fontWeight: 600 },
            itemStyle: { borderColor: C.surface, borderWidth: 3, borderRadius: 6 },
            emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(234,88,12,.4)" } },
          },
        ],
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * DonutChart — animated ring with a center total (Keep/Fix/Drop etc.)
 * ------------------------------------------------------------------------- */
export function DonutChart({
  data,
  height = 224,
  centerLabel = "Total",
}: {
  data: { name: string; value: number; color: string }[];
  height?: number;
  centerLabel?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        tooltip: { ...tooltipBase, formatter: (p: { name: string; value: number; percent: number }) => `${p.name}: <b>${p.value}</b> (${p.percent}%)` },
        series: [
          {
            type: "pie",
            radius: ["62%", "86%"],
            center: ["50%", "50%"],
            avoidLabelOverlap: true,
            padAngle: 2,
            itemStyle: { borderRadius: 6, borderColor: C.surface, borderWidth: 2 },
            label: {
              show: true,
              position: "center",
              formatter: () => `{v|${total}}\n{l|${centerLabel}}`,
              rich: {
                v: { fontSize: 30, fontWeight: 800, color: C.ink, fontFamily: "var(--font-sora)" },
                l: { fontSize: 11, color: C.faint, padding: [4, 0, 0, 0] },
              },
            },
            labelLine: { show: false },
            emphasis: { scale: true, scaleSize: 4, itemStyle: { shadowBlur: 10, shadowColor: "rgba(20,18,33,.2)" } },
            data: data.map((d) => ({ name: d.name, value: d.value, itemStyle: { color: d.color } })),
          },
        ],
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * HBar — horizontal bars, rounded ends, violet, animated (top issues etc.)
 * ------------------------------------------------------------------------- */
export function HBar({
  data,
  height = 224,
  name = "Value",
  from = HUE.amber,
  to = "#f59e0b",
}: {
  data: { name: string; value: number }[];
  height?: number;
  name?: string;
  from?: string;
  to?: string;
}) {
  const cats = data.map((d) => d.name);
  const vals = data.map((d) => d.value);
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        grid: { top: 6, right: 24, bottom: 6, left: 8, containLabel: true },
        tooltip: { ...tooltipBase, trigger: "axis", axisPointer: { type: "shadow" } },
        xAxis: { type: "value", splitLine: { lineStyle: { color: C.grid } }, axisLabel: { color: C.faint, fontSize: 11 } },
        yAxis: {
          type: "category",
          data: cats,
          inverse: true,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: C.muted, fontSize: 12, width: 92, overflow: "truncate" },
        },
        series: [
          {
            name,
            type: "bar",
            data: vals,
            barWidth: 16,
            itemStyle: {
              borderRadius: [0, 5, 5, 0],
              color: {
                type: "linear", x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [
                  { offset: 0, color: from },
                  { offset: 1, color: to },
                ],
              },
            },
            label: { show: true, position: "right", color: C.muted, fontSize: 11, fontWeight: 600 },
          },
        ],
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * OpportunityQuadrant — scatter: X=demand, Y=YoY growth, size=opportunity,
 * color=category. Quadrant dividers split rising/established vs niche/saturated.
 * Primary encoding is position; color is secondary (direct labels carry identity).
 * ------------------------------------------------------------------------- */
export type QuadItem = {
  name: string;
  demand: number;
  growth: number;
  opportunity: number;
  category: string;
};
export function OpportunityQuadrant({
  items,
  categories,
  height = 420,
  xSplit = 50,
}: {
  items: QuadItem[];
  categories: string[];
  height?: number;
  xSplit?: number;
}) {
  // Bubble size scaled from opportunity (clamped so nothing disappears/dominates).
  const sz = (o: number) => 14 + Math.max(0, Math.min(100, o)) * 0.34;
  const present = categories.filter((c) => items.some((it) => it.category === c));
  const series = present.map((cat) => ({
    name: cat,
    type: "scatter" as const,
    data: items
      .filter((it) => it.category === cat)
      .map((it) => ({
        value: [it.demand, it.growth, it.opportunity, it.name],
        symbolSize: sz(it.opportunity),
      })),
    itemStyle: {
      color: catColor(cat, categories),
      opacity: 0.88,
      borderColor: C.surface,
      borderWidth: 2,
    },
    emphasis: { focus: "series", itemStyle: { shadowBlur: 12, shadowColor: "rgba(20,18,33,.25)" } },
    label: {
      show: true,
      position: "top" as const,
      formatter: (p: { value: (number | string)[] }) => String(p.value[3]),
      color: C.muted,
      fontSize: 10.5,
      fontWeight: 600,
    },
    labelLayout: { hideOverlap: true, moveOverlap: "shiftY" as const },
  }));
  // Quadrant dividers live on the first series as markLines.
  if (series.length) {
    (series[0] as Record<string, unknown>).markLine = {
      silent: true,
      symbol: "none",
      lineStyle: { color: C.faint, type: "dashed", width: 1 },
      label: { show: false },
      data: [{ xAxis: xSplit }, { yAxis: 0 }],
    };
  }
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        grid: { top: 20, right: 24, bottom: 48, left: 46 },
        legend: {
          type: "scroll",
          bottom: 0,
          icon: "circle",
          itemWidth: 10,
          itemHeight: 10,
          textStyle: { color: C.muted, fontSize: 12 },
        },
        tooltip: {
          ...tooltipBase,
          formatter: (p: { value: (number | string)[]; seriesName: string }) =>
            `<b>${p.value[3]}</b><br/>Category: ${p.seriesName}<br/>` +
            `Demand: ${p.value[0]}/100<br/>Growth: ${(p.value[1] as number) >= 0 ? "+" : ""}${p.value[1]}%<br/>` +
            `Opportunity: ${p.value[2]}/100`,
        },
        xAxis: {
          type: "value",
          name: "Demand score →",
          nameLocation: "middle",
          nameGap: 30,
          nameTextStyle: { color: C.faint, fontSize: 11 },
          min: 0,
          max: 100,
          splitLine: { lineStyle: { color: C.grid } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: C.faint, fontSize: 11 },
        },
        yAxis: {
          type: "value",
          name: "YoY growth %",
          nameLocation: "middle",
          nameGap: 34,
          nameTextStyle: { color: C.faint, fontSize: 11 },
          splitLine: { lineStyle: { color: C.grid } },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: C.faint, fontSize: 11, formatter: "{value}%" },
        },
        series,
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * SignalRadar — multi-dimensional signal profile
 * ------------------------------------------------------------------------- */
export function SignalRadar({ dims, height = 244 }: { dims: { name: string; value: number }[]; height?: number }) {
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        tooltip: { ...tooltipBase },
        radar: {
          indicator: dims.map((d) => ({ name: d.name, max: 100 })),
          radius: "52%",
          center: ["50%", "53%"],
          axisName: { color: C.muted, fontSize: 10.5 },
          splitLine: { lineStyle: { color: C.line } },
          splitArea: { areaStyle: { color: ["rgba(246,244,251,0.5)", "rgba(255,255,255,0)"] } },
          axisLine: { lineStyle: { color: C.line } },
        },
        series: [
          {
            type: "radar",
            data: [
              {
                value: dims.map((d) => Math.round(d.value)),
                areaStyle: { color: rgba(HUE.cyan, 0.22) },
                lineStyle: { color: HUE.cyan, width: 2 },
                itemStyle: { color: HUE.cyan },
              },
            ],
          },
        ],
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * ColumnChart — vertical bars, gradient fill, rounded tops, peak highlighted.
 * Used for monthly interest (Service 1) and top movers (Service 3).
 * ------------------------------------------------------------------------- */
export function ColumnChart({
  labels,
  values,
  height = 240,
  color = HUE.green,
  suffix = "",
  highlightMax = true,
  horizontalFloor = 0,
}: {
  labels: string[];
  values: number[];
  height?: number;
  color?: string;
  suffix?: string;
  highlightMax?: boolean;
  horizontalFloor?: number;
}) {
  const maxIdx = values.indexOf(Math.max(...values));
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        grid: { top: 16, right: 14, bottom: 26, left: 38 },
        tooltip: {
          ...tooltipBase,
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: (ps: { name: string; value: number }[]) =>
            `${ps[0].name}: <b>${ps[0].value}${suffix}</b>`,
        },
        xAxis: {
          type: "category",
          data: labels,
          axisLine: { lineStyle: { color: C.line } },
          axisTick: { show: false },
          axisLabel: { color: C.faint, fontSize: 11, hideOverlap: true },
        },
        yAxis: {
          type: "value",
          min: horizontalFloor,
          splitLine: { lineStyle: { color: C.grid } },
          axisLabel: { color: C.faint, fontSize: 11, formatter: `{value}${suffix}` },
        },
        series: [
          {
            type: "bar",
            data: values.map((v, i) => ({
              value: v,
              itemStyle: {
                borderRadius: [5, 5, 0, 0],
                color: {
                  type: "linear", x: 0, y: 0, x2: 0, y2: 1,
                  colorStops: [
                    { offset: 0, color: highlightMax && i === maxIdx ? color : rgba(color, 0.9) },
                    { offset: 1, color: highlightMax && i === maxIdx ? color : rgba(color, 0.45) },
                  ],
                },
              },
            })),
            barMaxWidth: 26,
            barCategoryGap: "32%",
          },
        ],
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * Scatter2D — x/y scatter, points colored by group (stable color map), axis
 * names, direct value tooltip. Used for Price vs Listing quality (Service 2).
 * ------------------------------------------------------------------------- */
export type ScatterPoint = { x: number; y: number; name: string; group: string };
export function Scatter2D({
  points,
  groups,
  colorFor,
  xName,
  yName,
  height = 300,
  xSuffix = "",
  ySuffix = "",
  xPrefix = "",
}: {
  points: ScatterPoint[];
  groups: string[];
  colorFor: (g: string) => string;
  xName: string;
  yName: string;
  height?: number;
  xSuffix?: string;
  ySuffix?: string;
  xPrefix?: string;
}) {
  const present = groups.filter((g) => points.some((p) => p.group === g));
  const series = present.map((g) => ({
    name: g,
    type: "scatter" as const,
    symbolSize: 13,
    data: points.filter((p) => p.group === g).map((p) => ({ value: [p.x, p.y, p.name] })),
    itemStyle: { color: colorFor(g), opacity: 0.85, borderColor: C.surface, borderWidth: 1.5 },
    emphasis: { focus: "series", itemStyle: { shadowBlur: 10, shadowColor: "rgba(20,18,33,.25)" } },
  }));
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        grid: { top: 18, right: 22, bottom: 50, left: 48 },
        legend: { bottom: 0, icon: "circle", itemWidth: 10, itemHeight: 10, textStyle: { color: C.muted, fontSize: 12 } },
        tooltip: {
          ...tooltipBase,
          formatter: (p: { value: (number | string)[]; seriesName: string }) =>
            `<b>${p.value[2]}</b><br/>${p.seriesName}<br/>${xName}: ${xPrefix}${p.value[0]}${xSuffix}<br/>${yName}: ${p.value[1]}${ySuffix}`,
        },
        xAxis: {
          type: "value", name: xName, nameLocation: "middle", nameGap: 30,
          nameTextStyle: { color: C.faint, fontSize: 11 },
          splitLine: { lineStyle: { color: C.grid } },
          axisLine: { show: false }, axisTick: { show: false },
          axisLabel: { color: C.faint, fontSize: 11, formatter: `${xPrefix}{value}${xSuffix}` },
        },
        yAxis: {
          type: "value", name: yName, nameLocation: "middle", nameGap: 36, min: 0, max: 100,
          nameTextStyle: { color: C.faint, fontSize: 11 },
          splitLine: { lineStyle: { color: C.grid } },
          axisLine: { show: false }, axisTick: { show: false },
          axisLabel: { color: C.faint, fontSize: 11, formatter: `{value}${ySuffix}` },
        },
        series,
      }}
    />
  );
}

/* ----------------------------------------------------------------------------
 * StackedBar100 — one horizontal 100% composition bar, multi-color segments,
 * 2px surface gaps, in-segment labels. Used for store composition / mix.
 * ------------------------------------------------------------------------- */
export function StackedBar100({
  segments,
  height = 92,
}: {
  segments: { name: string; value: number; color: string }[];
  height?: number;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <ReactECharts
      style={{ height }}
      opts={{ renderer: "svg" }}
      notMerge
      option={{
        animationDuration: DUR,
        animationEasing: EASE,
        grid: { top: 10, right: 6, bottom: 6, left: 6 },
        tooltip: {
          ...tooltipBase,
          formatter: (p: { seriesName: string; value: number }) =>
            `${p.seriesName}: <b>${p.value}</b> (${Math.round((p.value / total) * 100)}%)`,
        },
        xAxis: { type: "value", max: total, show: false },
        yAxis: { type: "category", data: [""], show: false },
        series: segments.map((s) => ({
          name: s.name,
          type: "bar",
          stack: "mix",
          data: [s.value],
          barWidth: 26,
          itemStyle: { color: s.color, borderColor: C.surface, borderWidth: 2 },
          label: {
            show: s.value / total > 0.08,
            color: "#fff",
            fontSize: 11,
            fontWeight: 700,
            formatter: () => `${Math.round((s.value / total) * 100)}%`,
          },
        })),
      }}
    />
  );
}
