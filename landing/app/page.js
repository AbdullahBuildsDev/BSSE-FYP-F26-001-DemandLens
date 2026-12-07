import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IconRows from "@/components/IconRows";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";
import SpotCard from "@/components/SpotCard";
import Chart from "@/components/Chart";

const services = [
  ["📈", "Demand Research", "Enter any product → a GO / WATCH / AVOID verdict with demand score, trend and evidence.", "live", "demand-research"],
  ["🧾", "Store Audit", "Connect Shopify / eBay → see bestsellers, dead stock, pricing & SEO issues instantly.", "soon", "store-audit"],
  ["🔥", "Trending", "Browse what's rising right now across marketplaces and social — before it saturates.", "soon", "trending"],
  ["🚚", "Sourcing Intelligence", "Niche → top products → price-compare across AliExpress, Walmart & more → best margin.", "soon", "sourcing"],
  ["🛠️", "Product Improvement", "Compare your product against market standards and get clear improvement recommendations.", "soon", "product-improvement"],
  ["🤖", "3 AI modules inside", "Demand Radar (LLM), Lifecycle Classifier (ML, 92%), Niche Recommender (embeddings).", "info", "ai-modules"],
];
const steps = [
  ["Enter or connect", "Type a product/niche, or connect your Shopify / eBay store in one click."],
  ["We read the signals", "Search demand, trends, competitor ads and buyer conversations — aggregated & scored."],
  ["Get a verdict + evidence", "A clear GO / WATCH / AVOID with the proof behind it — before you spend."],
];
const why = [
  ["🎯", "Validation-first", "Check your own product, don't just scroll endless lists."],
  ["🔗", "Evidence-backed", "Every verdict links to the real source — verify it yourself."],
  ["📉", "ML lifecycle", "Know if you're too late — emerging to saturated, classified by ML."],
  ["🧭", "Full journey", "Sell it? Too late? What next? — all in one platform."],
];
const faqs = [
  ["What is DemandLens?", "DemandLens is an AI-powered store and demand intelligence platform. You enter a product or niche and get a GO / WATCH / AVOID verdict backed by real evidence."],
  ["Who is it for?", "Online sellers on Shopify, eBay, Walmart and similar marketplaces who want to check demand before spending money on stock or ads."],
  ["How is it different from product-list tools?", "Other tools help you browse winners. DemandLens validates your own choice, and every verdict links to its source."],
  ["Do I need a credit card to start?", "No. You can start free without a credit card."],
  ["Which services are available now?", "Demand Research is live. Store Audit, Trending, Sourcing and Product Improvement are coming soon."],
];
const strip = ["Search demand", "Trends", "Competitor ads", "Buyer conversations", "Shopify", "eBay", "Walmart", "AliExpress"];

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        {/* HERO */}
        <section className="grain relative isolate overflow-hidden pt-44 pb-52 md:pt-52 md:pb-64">
          <div className="glow absolute inset-x-0 bottom-0 -z-10 h-3/5" />
          <IconRows />
          <div className="mx-auto max-w-3xl px-5 text-center">
            <p className="fade-up mb-5 inline-block rounded-full border border-line bg-panel/80 px-4 py-1.5 text-xs text-zinc-300 backdrop-blur">◎ AI-powered demand intelligence</p>
            <h1 className="fade-up text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl" style={{ animationDelay: "100ms" }}>
              See demand <span className="text-gradient">before you spend.</span>
            </h1>
            <p className="fade-up mx-auto mt-6 max-w-xl text-lg text-zinc-300" style={{ animationDelay: "200ms" }}>
              DemandLens tells you what to sell and advertise — with real evidence — before you waste a rupee on the wrong product.
            </p>
            <div className="fade-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "300ms" }}>
              <Link href="https://demandlens.pages.dev/app" className="btn-white group">Start free <span aria-hidden className="transition group-hover:translate-x-1">›</span></Link>
              <Link href="/demo" className="btn-ghost bg-black/30 backdrop-blur">▶ Watch demo</Link>
            </div>
            <p className="fade-up mt-4 text-sm text-zinc-400" style={{ animationDelay: "400ms" }}>Look first, then spend. · No credit card required.</p>
          </div>
        </section>

        {/* PREVIEW */}
        <section className="relative z-10 mx-auto -mt-28 max-w-6xl px-5 md:-mt-40">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-brand/25">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
                <span className="ml-3 rounded bg-white/5 px-3 py-1 text-xs text-muted">app.demandlens.com</span>
              </div>
              <div className="grid gap-4 p-5 md:grid-cols-3 md:p-8">
                {[["Verdict", <span key="v" className="text-emerald-400">GO</span>], ["Demand score", <span key="s"><Counter to={87} /> <span className="text-lg text-muted">/ 100</span></span>], ["Trend", <span key="t" className="text-brand">▲ Rising</span>]].map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-line bg-ink p-5 transition hover:border-brand/50"><p className="text-xs uppercase tracking-wide text-muted">{k}</p><p className="mt-2 text-3xl font-semibold">{v}</p></div>
                ))}
                <div className="rounded-lg border border-line bg-ink p-5 md:col-span-3">
                  <p className="mb-4 text-sm font-medium">Demand index · last 12 months <span className="ml-2 text-xs text-muted">(hover the chart)</span></p>
                  <Chart data={[30, 38, 35, 48, 52, 49, 62, 70, 66, 78, 85, 92]} height={230} />
                </div>
              </div>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-4 text-center sm:grid-cols-3">
            <div><p className="text-3xl font-semibold">GO · WATCH · AVOID</p><p className="mt-1 text-sm text-zinc-400">clear verdicts</p></div>
            <div><p className="text-3xl font-semibold"><Counter to={92} suffix="%" /></p><p className="mt-1 text-sm text-zinc-400">ML lifecycle accuracy</p></div>
            <div><p className="text-3xl font-semibold"><Counter to={4} /></p><p className="mt-1 text-sm text-zinc-400">evidence sources</p></div>
          </div>
        </section>

        {/* STRIP */}
        <section className="mt-20 border-y border-line py-6">
          <p className="mb-4 text-center text-xs uppercase tracking-widest text-muted">Signals and marketplaces we work with</p>
          <div className="fade-x overflow-hidden">
            <div className="flex w-max gap-4" style={{ animation: "marquee 35s linear infinite" }}>
              {[...strip, ...strip, ...strip, ...strip].map((s, i) => (
                <span key={i} className="rounded-full border border-line bg-panel px-5 py-2 text-sm text-zinc-300">{s}</span>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="mx-auto max-w-7xl px-5 py-24">
          <Reveal>
            <p className="text-sm font-medium text-brand">One platform · 5 services</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">Everything a seller needs — before they spend</h2>
            <p className="mt-4 max-w-2xl text-zinc-400">Connect your store or enter a product. DemandLens answers every question in the seller&apos;s journey.</p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(([icon, t, d, s, slug], i) => (
              <Reveal key={t} delay={i * 80}>
                <SpotCard className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand/15 text-2xl transition group-hover:scale-110 group-hover:bg-brand/25">{icon}</span>
                    {s === "soon" && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">soon</span>}
                    {s === "live" && <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] text-emerald-400">live</span>}
                  </div>
                  <h3 className="mt-5 text-lg font-medium">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{d}</p>
                  <Link href={`/services/${slug}`} className="mt-5 inline-block text-sm text-brand">Learn more <span className="inline-block transition group-hover:translate-x-1">›</span></Link>
                </SpotCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* HOW */}
        <section id="how" className="border-y border-line bg-panel/40 py-24">
          <div className="mx-auto max-w-7xl px-5">
            <Reveal>
              <p className="text-sm font-medium text-brand">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">From guess to decision in seconds</h2>
              <p className="mt-4 max-w-2xl text-zinc-400">No spreadsheets, no guesswork. Real signals → a clear verdict.</p>
            </Reveal>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {steps.map(([t, d], i) => (
                <Reveal key={t} delay={i * 120}>
                  <SpotCard className="h-full p-7">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brand/20 font-semibold text-brand transition group-hover:bg-brand group-hover:text-white">{i + 1}</span>
                    <h3 className="mt-5 text-xl font-medium">{t}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{d}</p>
                  </SpotCard>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-10 text-center"><Link href="/demo" className="btn-ghost">▶ Watch the demo</Link></Reveal>
          </div>
        </section>

        {/* COMPARE */}
        <section className="mx-auto max-w-7xl px-5 py-24">
          <Reveal>
            <h2 className="max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">Same question. A different answer.</h2>
            <p className="mt-4 max-w-2xl text-zinc-400">A guess is cheap until you buy the stock. DemandLens gives you proof first.</p>
            <p className="mt-8 rounded-lg border border-line bg-panel px-5 py-4 text-zinc-200">You ask: “Should I sell ergonomic office chairs?”</p>
          </Reveal>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Reveal><SpotCard className="h-full p-7">
              <p className="text-sm text-muted">A typical product-list tool</p>
              <p className="mt-3 text-zinc-300">“Here are 50 trending products. Office chairs seem popular.”</p>
              <ul className="mt-5 space-y-2 text-sm text-zinc-400"><li>✕ No verdict on your own product</li><li>✕ No source you can verify</li><li>✕ Can&apos;t tell if you are too late</li></ul>
            </SpotCard></Reveal>
            <Reveal delay={120}><SpotCard className="h-full border-brand/60 p-7">
              <p className="text-sm text-brand">DemandLens</p>
              <p className="mt-3 text-zinc-100">“<b className="text-emerald-400">GO</b> — demand score 87, rising trend, still in the growth stage. Evidence linked below.”</p>
              <ul className="mt-5 space-y-2 text-sm text-zinc-300"><li>✓ Clear GO / WATCH / AVOID verdict</li><li>✓ Every figure links to its source</li><li>✓ ML lifecycle: emerging → saturated</li></ul>
            </SpotCard></Reveal>
          </div>
        </section>

        {/* WHY */}
        <section id="why" className="mx-auto max-w-7xl px-5 pb-24">
          <Reveal>
            <p className="text-sm font-medium text-brand">Why DemandLens</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">Not another product-list tool</h2>
            <p className="mt-4 max-w-2xl text-zinc-400">Others help you browse winners. DemandLens validates <i>your</i> choice — with proof.</p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(([ic, t, d], i) => (
              <Reveal key={t} delay={i * 90}><SpotCard className="h-full p-6">
                <span className="text-3xl">{ic}</span><h3 className="mt-4 font-medium">{t}</h3><p className="mt-2 text-sm text-zinc-400">{d}</p>
              </SpotCard></Reveal>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-5 pb-24">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Frequently asked questions</h2>
            <div className="mt-8 divide-y divide-line border-y border-line">
              {faqs.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium transition hover:text-brand">
                    {q}<span className="text-xl text-muted transition duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </section>

        {/* CTA */}
        <section className="grain relative isolate overflow-hidden border-t border-line py-28 text-center">
          <div className="glow absolute inset-x-0 bottom-0 -z-10 h-full opacity-70" />
          <Reveal>
            <h2 className="px-5 text-4xl font-semibold tracking-tight md:text-6xl">Stop guessing. <span className="text-gradient">Start deciding.</span></h2>
            <p className="mt-4 text-zinc-300">Join sellers who check demand before they spend.</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="https://demandlens.pages.dev/app" className="btn-white group">Get started free <span aria-hidden className="transition group-hover:translate-x-1">›</span></Link>
              <Link href="/demo" className="btn-ghost bg-black/30">Request a demo</Link>
            </div>
            <p className="mt-3 text-sm text-zinc-400">No credit card needed</p>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
