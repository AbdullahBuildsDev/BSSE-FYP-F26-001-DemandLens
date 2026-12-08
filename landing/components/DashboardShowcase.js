/* ============================================================================
   DemandLens analytics-suite mockup — Walmart/Shopify-admin-style widgets.
   Light theme, styled product mockup (sample data, not live numbers).
   Top performers · interest cohort retention · channel & category bars ·
   search-query → top-products report.
   ========================================================================== */

const INK = "#303030";
const MUTED = "#616161";
const FAINT = "#8a8a8a";
const LINE = "#e3e3e3";
const VIO = "#7c5cff";
const VIO_DEEP = "#5b3df0";
const SKY = "#2c6ecb";
const POS = "#1a7f4b";
const ROSE = "#c9382f";

function Card({ title, info, action, children, className = "" }) {
  return (
    <div className={`rounded-xl border border-[#e3e3e3] bg-white p-4 shadow-[0_1px_0_rgba(0,0,0,0.03)] ${className}`}>
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-[13px] font-semibold" style={{ color: INK }}>{title}</h4>
        {action && <span className="text-[12px] font-medium" style={{ color: SKY }}>{action}</span>}
      </div>
      {info && <p className="-mt-2 mb-2 text-[11px]" style={{ color: FAINT }}>{info}</p>}
      {children}
    </div>
  );
}

/* ---- Top performers (3 ranked lists) ---- */
const TOP_NICHES = ["Stanley tumbler", "Walking pad", "Red light mask", "Collagen coffee", "Magnetic lashes"];
const TOP_QUERIES = [["air fryer", "15,400"], ["led strip lights", "14,961"], ["mini pc", "13,984"], ["resistance bands", "13,239"], ["car vacuum", "9,175"]];
const TREND_QUERIES = [["walking pad", "8,843"], ["red light therapy", "8,709"], ["portable blender", "8,032"], ["collagen coffee", "4,343"], ["magnetic lashes", "340"]];

function RankList({ rows, head, trend }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between border-b border-[#eee] pb-1.5 text-[11px] font-semibold" style={{ color: FAINT }}>
        <span>{head[0]}</span><span>{head[1]}</span>
      </div>
      <div className="space-y-1.5">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-[12.5px]">
            <span className="flex min-w-0 items-center gap-1.5" style={{ color: INK }}>
              <span className="truncate">{Array.isArray(r) ? r[0] : r}</span>
              {trend && <span style={{ color: POS }}>↗</span>}
            </span>
            <span className="shrink-0 font-medium" style={{ color: MUTED }}>{Array.isArray(r) ? r[1] : `#${i + 1}`}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopPerformers() {
  return (
    <Card title="Your top performers" info="Where your demand and traffic are concentrated right now.">
      <div className="grid gap-5 md:grid-cols-3">
        <RankList head={["Top rising niches", "Rank"]} rows={TOP_NICHES} />
        <RankList head={["Top search queries", "Frequency"]} rows={TOP_QUERIES} />
        <RankList head={["Trending queries", "Frequency"]} rows={TREND_QUERIES} trend />
      </div>
    </Card>
  );
}

/* ---- Interest cohort retention (heatmap) ---- */
const COHORTS = [
  ["Apr 2026", 543, [4.4, 5.1, 1.6, 1.4, 1.8, 0.9, 0.9, 0.5]],
  ["May 2026", 606, [5.9, 4.6, 1.9, 1.3, 1.1, 0.8, 1.1]],
  ["Jun 2026", 783, [6.3, 4.8, 2.0, 1.1, 1.4, 1.0]],
  ["Jul 2026", 940, [8.0, 2.3, 1.0, 1.3, 0.6]],
  ["Aug 2026", 895, [5.8, 3.4, 1.4, 1.4]],
  ["Sep 2026", 838, [6.9, 4.1, 1.3]],
  ["Oct 2026", 850, [5.7, 2.9]],
  ["Nov 2026", 784, [4.9]],
];
function Cohort() {
  const max = 8.1;
  return (
    <Card title="Interest cohort retention" info="How often each month's new audience keeps coming back.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate" style={{ borderSpacing: "3px" }}>
          <thead>
            <tr className="text-[11px]" style={{ color: FAINT }}>
              <th className="px-1 text-left font-semibold">Cohort</th>
              <th className="px-1 text-left font-semibold">Audience</th>
              {Array.from({ length: 8 }).map((_, i) => <th key={i} className="px-1 text-center font-semibold">Mo {i}</th>)}
            </tr>
          </thead>
          <tbody>
            {COHORTS.map(([m, c, vals]) => (
              <tr key={m}>
                <td className="whitespace-nowrap px-1 text-[12px]" style={{ color: INK }}>{m}</td>
                <td className="px-1 text-[12px]" style={{ color: MUTED }}>{c}</td>
                {Array.from({ length: 8 }).map((_, i) => {
                  const v = vals[i];
                  if (v == null) return <td key={i} />;
                  const t = Math.min(1, v / max);
                  return (
                    <td key={i} className="rounded-md text-center text-[11.5px] font-medium"
                      style={{ background: `rgba(124,92,255,${0.12 + t * 0.78})`, color: t > 0.5 ? "#fff" : INK, padding: "6px 4px" }}>
                      {v}%
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ---- Bar cards ---- */
const CHANNELS = [
  ["YouTube", 33, "+35%", false], ["TikTok", 28, "+61%", false], ["Google", 24, "+12%", false],
  ["Reddit", 18, "+22%", false], ["Pinterest", 11, "−8%", true],
];
const CATEGORIES = [
  ["Home & Kitchen", 41, "+41%"], ["Fitness", 35, "+35%"], ["Beauty", 29, "+29%"],
  ["Tech & Gadgets", 22, "+22%"], ["Outdoors", 14, "+14%"],
];
function BarRow({ k, v, g, down, max, color }) {
  return (
    <div>
      <div className="mb-0.5 flex items-center justify-between text-[12px]">
        <span style={{ color: INK }}>{k}</span>
        <span className="font-semibold" style={{ color: down ? ROSE : POS }}>{down ? "↘" : "↗"} {g}</span>
      </div>
      <div className="h-2 w-full rounded-full" style={{ background: "#eee" }}>
        <div className="h-full rounded-full chart-reveal" style={{ width: `${(v / max) * 100}%`, background: color }} />
      </div>
    </div>
  );
}
function ChannelBars() {
  const max = Math.max(...CHANNELS.map((c) => c[1]));
  return (
    <Card title="Interest by channel" info="Where the audience for your niches is talking.">
      <div className="space-y-2.5">
        {CHANNELS.map(([k, v, g, down]) => <BarRow key={k} k={k} v={v} g={g} down={down} max={max} color={`linear-gradient(90deg, ${SKY}, #5b9be8)`} />)}
      </div>
    </Card>
  );
}
function CategoryBars() {
  const max = Math.max(...CATEGORIES.map((c) => c[1]));
  return (
    <Card title="Demand momentum by category" info="Year-over-year interest growth by category.">
      <div className="space-y-2.5">
        {CATEGORIES.map(([k, v, g]) => <BarRow key={k} k={k} v={v} g={g} max={max} color={`linear-gradient(90deg, ${VIO_DEEP}, ${VIO})`} />)}
      </div>
    </Card>
  );
}

/* ---- Search query → top clicked products ---- */
const QUERY_ROWS = [
  ["air fryer", 1, "Ninja AF101", "Cosori Pro LE", "Instant Vortex 6"],
  ["led strip lights", 2, "Govee RGBIC", "Philips Hue", "Nexillumi 50ft"],
  ["walking pad", 3, "WalkingPad A1", "Sperax 2-in-1", "Urevo Lite"],
  ["mini pc", 4, "Beelink SER5", "GMKtec N100", "Minisforum UM"],
  ["red light mask", 5, "Omnilux", "Qure LED", "Dr. Dennis"],
];
function QueryReport() {
  return (
    <Card title="Search query → top products" info="For any query, the products people actually click.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left">
          <thead>
            <tr className="border-b border-[#eee] text-[11px]" style={{ color: FAINT }}>
              <th className="py-1.5 pr-3 font-semibold">Query</th>
              <th className="py-1.5 pr-3 font-semibold">Rank</th>
              <th className="py-1.5 pr-3 font-semibold">#1 clicked</th>
              <th className="py-1.5 pr-3 font-semibold">#2 clicked</th>
              <th className="py-1.5 font-semibold">#3 clicked</th>
            </tr>
          </thead>
          <tbody>
            {QUERY_ROWS.map((r) => (
              <tr key={r[0]} className="border-b border-[#f1f1f1]">
                <td className="py-2 pr-3 text-[12.5px] font-medium" style={{ color: INK }}>{r[0]}</td>
                <td className="py-2 pr-3 text-[12.5px]" style={{ color: MUTED }}>#{r[1]}</td>
                <td className="py-2 pr-3 text-[12.5px]" style={{ color: SKY }}>{r[2]}</td>
                <td className="py-2 pr-3 text-[12.5px]" style={{ color: SKY }}>{r[3]}</td>
                <td className="py-2 text-[12.5px]" style={{ color: SKY }}>{r[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ---- Connected store overview (eBay / Shopify Seller-Hub style) ---- */
const SALES_BARS = [2.1, 8.4, 1.2, 0, 4.6, 5.1, 0, 1.8, 0, 3.2, 0, 0.6, 2.4, 0, 1.1, 3.6];
const SALES_PERIODS = [
  ["Today", "$0.00", null, false],
  ["Last 7 days", "$980.40", null, false],
  ["Last 31 days", "$18,420.65", "+54.2%", false],
  ["Last 90 days", "$47,310.22", null, false],
];
const LISTINGS = [
  ["Active listings", "6,120", null, false], ["Drafts", "14", null, false],
  ["With questions", "5", null, false], ["Buy It Now renewing", "380", null, false],
  ["Scheduled", "0", null, false], ["Unsold / not relisted", "64", null, false],
];
const TRAFFIC = [
  ["Listing impressions", "1.58M", "+11.4%", false],
  ["Click-through rate", "0.6%", "+0.1 pts", false],
  ["Listing page views", "17,900", "−12.3%", true],
  ["Sales conversion rate", "0.2%", "+0.0 pts", false],
];
const SELLER = [
  ["Transaction defect rate", "0.1%", null, false], ["Late shipment rate", "0.00%", null, false],
  ["Tracking uploaded on time", "99.8%", null, false], ["Cases without resolution", "0.00%", null, false],
];
const FEEDBACK_RECENT = [
  "Fast delivery, exactly as described",
  "Great communication — thank you!",
  "Would buy from this seller again",
];

function MiniBars({ data, color }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex h-16 items-end gap-[3px]">
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-[2px] chart-reveal"
          style={{ height: `${Math.max(4, (v / max) * 100)}%`, background: v > 0 ? color : "#e4e4e7" }}
        />
      ))}
    </div>
  );
}

function MetricRow({ k, v, g, down }) {
  return (
    <div className="flex items-center justify-between border-b border-[#f1f1f1] py-1.5 text-[12.5px] last:border-0">
      <span style={{ color: INK }}>{k}</span>
      <span className="flex items-center gap-2">
        {g && <span className="font-semibold" style={{ color: down ? ROSE : POS }}>{down ? "↘" : "↗"} {g}</span>}
        <span className="font-semibold" style={{ color: MUTED }}>{v}</span>
      </span>
    </div>
  );
}

function Col({ label, badge, badgeColor, children }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[12px] font-semibold" style={{ color: FAINT }}>{label}</span>
        {badge && (
          <span className="rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ background: badgeColor ? "#e7f3ec" : "transparent", color: badgeColor || POS }}>
            {badge}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function StoreOverview() {
  return (
    <Card title="Connected store overview" info="A live snapshot of any store you connect — Shopify, eBay or Walmart.">
      <div className="grid gap-5 lg:grid-cols-3">
        <Col label="Sales · last 31 days" badge="↗ +54.2%" badgeColor={POS}>
          <MiniBars data={SALES_BARS} color={`linear-gradient(180deg, ${VIO}, ${VIO_DEEP})`} />
          <div className="mt-2">
            {SALES_PERIODS.map(([k, v, g, d]) => <MetricRow key={k} k={k} v={v} g={g} down={d} />)}
          </div>
        </Col>
        <Col label="Listings">
          {LISTINGS.map(([k, v, g, d]) => <MetricRow key={k} k={k} v={v} g={g} down={d} />)}
        </Col>
        <Col label="Traffic">
          {TRAFFIC.map(([k, v, g, d]) => <MetricRow key={k} k={k} v={v} g={g} down={d} />)}
        </Col>
      </div>

      <div className="mt-5 grid gap-5 border-t border-[#eee] pt-4 md:grid-cols-2">
        <Col label="Seller level (US)" badge="Above Standard" badgeColor={POS}>
          {SELLER.map(([k, v, g, d]) => <MetricRow key={k} k={k} v={v} g={g} down={d} />)}
        </Col>
        <Col label="Feedback" badge="98.9% positive" badgeColor={INK}>
          <div className="space-y-2 pt-0.5">
            {FEEDBACK_RECENT.map((t, i) => (
              <div key={i} className="flex items-start gap-2 text-[12.5px]" style={{ color: INK }}>
                <span className="mt-[2px]" style={{ color: POS }}>●</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </Col>
      </div>
    </Card>
  );
}

export default function DashboardShowcase() {
  return (
    <section className="pt-4">
      <div className="text-center">
        <p className="text-sm font-medium text-brand">The full analytics suite</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-100 md:text-3xl">Everything you need to decide, in one dashboard</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-zinc-400">Top performers, audience retention cohorts, channel &amp; category momentum, and search-query intelligence — the same clean reporting US sellers expect, built for demand.</p>
      </div>

      <div className="relative mt-8">
        <div aria-hidden className="pointer-events-none absolute inset-x-[-6%] bottom-0 top-[6%] -z-10 overflow-hidden"><div className="aurora absolute inset-0" /></div>
        <div className="rise-in relative overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-brand/25">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
            <span className="ml-3 rounded bg-white/5 px-3 py-1 text-xs text-muted">app.demandlens.com/insights</span>
            <span className="ml-auto rounded-full bg-white/5 px-2.5 py-0.5 text-[10.5px] text-muted">Sample data</span>
          </div>
          <div className="space-y-3 bg-[#f3f3f4] p-4 sm:p-5">
            <StoreOverview />
            <TopPerformers />
            <Cohort />
            <div className="grid gap-3 md:grid-cols-2">
              <ChannelBars />
              <CategoryBars />
            </div>
            <QueryReport />
          </div>
        </div>
      </div>
    </section>
  );
}
