/* ============================================================================
   The science behind DemandLens — the "theory" section for the Why page.
   Explains the real pipeline, the free data sources, the demand-score blend,
   lifecycle classification and the honesty principle. Dark landing theme.
   ========================================================================== */
import Reveal from "./Reveal";
import Icon from "./Icon";

const STEPS = [
  ["⌨️", "Product or niche", "You type what you actually want to sell."],
  ["🔎", "Resolve topic", "Matched to a real Wikipedia subject."],
  ["📡", "24-month signal", "Monthly public-interest pageviews."],
  ["📈", "0–100 index", "Drift-corrected and log-scaled."],
  ["📉", "Score + lifecycle", "Demand score, stage and seasonality."],
  ["✅", "Verdict + evidence", "GO / WATCH / AVOID you can verify."],
];

const SOURCES = [
  ["📈", "Wikipedia Pageviews", "Free, keyless public-interest data — our demand proxy. ~24 months of monthly views for the matched topic, measured as a share of total Wikipedia traffic so platform growth never fakes a trend."],
  ["🔎", "Google Autocomplete", "Real buyer-intent related niches (US market), surfaced so you can branch your research — never scraped private data, never a made-up suggestion."],
  ["🧠", "AI analyst (Gemini)", "A natural-language read of the signals, with a deterministic fallback built from the same real numbers — so the card always shows and never invents one."],
];

const WEIGHTS = [
  ["Interest level", 55, "How much attention the niche gets right now."],
  ["12-mo momentum", 30, "Whether interest is climbing or fading (YoY)."],
  ["Consistency", 15, "Steady demand vs one-off spikes — steadier is safer."],
];

const STAGES = ["Emerging", "Growing", "Peaking", "Declining", "Saturated"];

const VERDICTS = [
  ["GO", "Strong & rising", "text-emerald-400", "border-emerald-500/30 bg-emerald-500/10"],
  ["WATCH", "Mixed signal", "text-amber-400", "border-amber-500/30 bg-amber-500/10"],
  ["AVOID", "Weak / declining", "text-rose-400", "border-rose-500/30 bg-rose-500/10"],
];

export default function DemandScience() {
  return (
    <section className="pt-4">
      <Reveal>
        <p className="text-sm font-medium text-brand">The science behind it</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
          How DemandLens turns a product into a verdict
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-zinc-400">
          No paid data, no black box. Every verdict is built from real, public signals you can open and
          check yourself — and when the signal isn&apos;t there, we say so instead of guessing.
        </p>
      </Reveal>

      {/* the pipeline */}
      <Reveal delay={80}>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {STEPS.map(([ic, t, d], i) => (
            <div key={t} className="rounded-xl border border-line bg-panel p-4 transition hover:border-brand/50">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand/15 text-brand">
                <Icon e={ic} className="h-[18px] w-[18px]" />
              </span>
              <p className="mt-3 text-[11px] font-semibold tracking-wide text-zinc-500">STEP {i + 1}</p>
              <h3 className="mt-0.5 text-sm font-medium">{t}</h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">{d}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* the data */}
      <Reveal delay={120}>
        <h3 className="mt-14 text-lg font-semibold">The data — all real, all free</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {SOURCES.map(([ic, t, d]) => (
            <div key={t} className="rounded-xl border border-line bg-panel p-5 transition hover:border-brand/50">
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand/15 text-brand">
                <Icon e={ic} />
              </span>
              <h4 className="mt-4 text-base font-medium">{t}</h4>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{d}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* score formula + lifecycle/verdict */}
      <Reveal delay={160}>
        <div className="mt-14 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-panel p-6">
            <h3 className="text-lg font-semibold">The demand score</h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              A weighted 0–100 blend of the real signals — never a single number pulled from thin air.
            </p>
            <div className="mt-5 space-y-4">
              {WEIGHTS.map(([k, w, d]) => (
                <div key={k}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium">{k}</span>
                    <span className="text-sm font-semibold text-brand">{w}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="chart-reveal h-full rounded-full bg-gradient-to-r from-brand2 to-brand"
                      style={{ width: `${w}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[12px] text-zinc-500">{d}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-panel p-6">
            <h3 className="text-lg font-semibold">Lifecycle &amp; verdict</h3>
            <p className="mt-1.5 text-sm text-zinc-400">
              A rule-based read of the 24-month trend places every niche on its curve, then turns it into a call.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {STAGES.map((s, i) => (
                <span key={s} className="flex items-center gap-2">
                  <span className="rounded-full border border-line bg-white/5 px-3 py-1 text-[12.5px] text-zinc-200">{s}</span>
                  {i < STAGES.length - 1 && <span className="text-zinc-600">→</span>}
                </span>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 text-center">
              {VERDICTS.map(([v, d, tc, bc]) => (
                <div key={v} className={`rounded-lg border py-3 ${bc}`}>
                  <p className={`text-sm font-semibold ${tc}`}>{v}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* honesty principle */}
      <Reveal delay={200}>
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-brand/30 bg-brand/5 p-5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand">
            <Icon e="✅" className="h-[18px] w-[18px]" />
          </span>
          <p className="text-sm leading-relaxed text-zinc-300">
            <span className="font-semibold text-white">Honesty by design.</span> If a product has no reliable
            public signal, DemandLens returns an honest “insufficient data” — it never fabricates a score.
            Every number links back to its source so you can verify it before you spend a dollar.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
