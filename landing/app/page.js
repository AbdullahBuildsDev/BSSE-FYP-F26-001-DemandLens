import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";
import SpotCard from "@/components/SpotCard";
import HeroScience from "@/components/HeroScience";
import HeroDashboard from "@/components/HeroDashboard";
import CaseStudy from "@/components/CaseStudy";
import Icon from "@/components/Icon";
import Pipeline from "@/components/Pipeline";

export const metadata = {
  title: "DemandLens — AI Product Demand Research & Validation for US Ecommerce Sellers",
  description:
    "DemandLens is an AI demand intelligence platform for US ecommerce sellers on Shopify, Amazon, Walmart and eBay. Validate any product with a GO / WATCH / AVOID verdict, a 0–100 demand score, a 12-month trend and real, linked evidence — before you spend a dollar on inventory or ads.",
  keywords: [
    "product demand research", "product validation tool", "ecommerce demand research USA",
    "winning product research", "dropshipping product research", "Shopify product research",
    "Amazon product research", "Walmart marketplace research", "trending products 2026",
    "demand forecasting ecommerce", "store audit tool", "US ecommerce analytics",
    "what to sell online", "niche research tool", "GO WATCH AVOID verdict",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "DemandLens — AI Product Demand Research for US Ecommerce Sellers",
    description:
      "Validate any product before you spend. GO / WATCH / AVOID verdicts, demand scores and real evidence for US sellers on Shopify, Amazon, Walmart and eBay.",
    url: "/", siteName: "DemandLens", type: "website", locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: "DemandLens — AI Product Demand Research (US)",
    description: "See demand before you spend. Product validation for US ecommerce sellers." },
};

const services = [
  ["📈", "Demand Research", "Validate any product before you buy stock. Enter a product or niche and get a GO / WATCH / AVOID verdict with a 0–100 demand score, a 12-month trend and linked evidence.", "live", "demand-research",
    ["GO / WATCH / AVOID verdict in seconds", "0–100 demand score + 12-month trend", "Evidence from US search demand & marketplaces", "Validate before buying inventory"]],
  ["🧾", "Store Audit", "Connect Shopify, eBay or Walmart for a full store health check — bestsellers, dead stock, pricing gaps and on-page SEO issues surfaced in seconds.", "live", "store-audit",
    ["Shopify, eBay & Walmart health check", "Dead-stock & slow-mover detection", "Pricing gaps vs the US market", "On-page product SEO issues flagged"]],
  ["🔥", "Trending", "Spot rising niches and winning products early, ranked by real year-over-year interest growth — enter the trend before it saturates.", "live", "trending",
    ["Rising US niches by YoY interest growth", "Catch winning products before saturation", "Built on real public-interest data", "One-click full demand check"]],
  ["🚚", "Sourcing Intelligence", "Go from niche to margin: find the top products and price-compare across AliExpress, Walmart and more to lock in the best profit.", "soon", "sourcing",
    ["Top products for any niche", "Price-compare AliExpress, Walmart & more", "Margin estimates per product", "Best-supplier shortlist"]],
  ["🛠️", "Product Improvement", "Benchmark your product against market standards and real buyer feedback, then get clear, prioritized recommendations to improve it.", "soon", "product-improvement",
    ["Benchmark vs market standards", "Insights from real US buyer feedback", "Prioritized improvement recommendations", "Track changes over time"]],
  ["🤖", "3 AI modules inside", "Demand Radar (LLM) reads the signals, the Lifecycle Classifier (ML, 92%) flags saturation, and the Niche Recommender (embeddings) finds what to sell next.", "info", "ai-modules",
    ["Demand Radar — LLM signal scoring", "Lifecycle Classifier — ML, 92% accuracy", "Niche Recommender — embeddings", "One evidence-backed report"]],
];
const steps = [
  ["Enter or connect", "Type any product or niche, or connect your Shopify, eBay or Walmart store in one click — no spreadsheets, no setup."],
  ["We read the signals", "DemandLens aggregates search demand, year-over-year trends, competitor ads and buyer conversations, then scores them into one demand index."],
  ["Get a verdict + evidence", "A clear GO / WATCH / AVOID with a demand score, lifecycle stage and every source linked — so you can verify before you spend."],
];
const why = [
  ["🎯", "Validation-first", "Check your own product, don't just scroll endless lists."],
  ["🔗", "Evidence-backed", "Every verdict links to the real source — verify it yourself."],
  ["📉", "ML lifecycle", "Know if you're too late — emerging to saturated, classified by ML."],
  ["🧭", "Full journey", "Sell it? Too late? What next? — all in one platform."],
];
const faqs = [
  ["What is DemandLens?", "DemandLens is an AI-powered product demand research and store intelligence platform. You enter a product or niche and get a GO / WATCH / AVOID verdict, a 0–100 demand score and an ML lifecycle stage — all backed by real, linked evidence."],
  ["Is DemandLens built for US ecommerce sellers?", "Yes. DemandLens is made for sellers in the United States running on Shopify, Amazon, Walmart and eBay. Demand signals, year-over-year trends and pricing are read with the US market in mind."],
  ["Does it work for Shopify, Amazon, Walmart and eBay?", "Yes. You can enter any product or niche, or connect a Shopify, eBay or Walmart store to run a full store audit — bestsellers, dead stock, pricing gaps and on-page SEO issues."],
  ["Is it a free product research tool?", "You can start free, with no credit card. Demand Research with GO / WATCH / AVOID verdicts, demand scores and 12-month trends is available now."],
  ["How is it different from product-list tools?", "Other tools help you browse endless lists of winners. DemandLens validates your own product choice, classifies its lifecycle stage with ML, and links every verdict to its real source."],
  ["Which services are available now?", "Demand Research, Store Audit and Trending are live. Sourcing Intelligence and Product Improvement are coming soon."],
];
const strip = ["Search demand", "Trends", "Competitor ads", "Buyer conversations", "Shopify", "eBay", "Walmart", "AliExpress"];

const SITE = "https://demandlens.pages.dev";
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization", "@id": `${SITE}/#org`, name: "DemandLens", url: SITE,
      description: "AI product demand research and store intelligence platform for US ecommerce sellers.",
      areaServed: "US",
    },
    {
      "@type": "WebSite", "@id": `${SITE}/#website`, url: SITE, name: "DemandLens",
      publisher: { "@id": `${SITE}/#org` }, inLanguage: "en-US",
    },
    {
      "@type": "SoftwareApplication", name: "DemandLens", applicationCategory: "BusinessApplication",
      operatingSystem: "Web", url: SITE,
      description: "AI product demand research & validation for US ecommerce sellers on Shopify, Amazon, Walmart and eBay. GO / WATCH / AVOID verdicts, demand scores and real evidence before you spend.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main>
        {/* HERO */}
        <section className="grain relative isolate overflow-hidden pt-32 pb-40 md:pt-40 md:pb-48">
          <div className="hero-grid-bg pointer-events-none absolute inset-0 -z-10" />
          <div className="glow absolute inset-x-0 bottom-0 -z-10 h-3/5" />
          <div className="mx-auto max-w-3xl px-5 text-center">
            <p className="fade-up mb-5 inline-block rounded-full border border-line bg-panel/80 px-4 py-1.5 text-xs text-zinc-300 backdrop-blur">◎ AI-powered demand intelligence</p>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
              {["See", "demand"].map((w, i) => (
                <span key={w} className="word-burn mr-[0.22em]" style={{ animationDelay: `${i * 90}ms` }}>{w}</span>
              ))}
              <span className="word-burn text-gradient" style={{ animationDelay: "200ms" }}>before you spend.</span>
            </h1>
            <p className="fade-up mx-auto mt-6 max-w-xl text-lg text-zinc-300" style={{ animationDelay: "200ms" }}>
              AI product demand research for US ecommerce sellers on Shopify, Amazon, Walmart and eBay. DemandLens tells you what to sell and advertise — with real evidence — before you waste a dollar on the wrong product.
            </p>
            <div className="fade-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "300ms" }}>
              <Link href="/app" className="btn-white group">Start free <span aria-hidden className="transition group-hover:translate-x-1">›</span></Link>
              <Link href="/demo" className="btn-ghost bg-black/30 backdrop-blur">▶ Watch demo</Link>
            </div>
            <p className="fade-up mt-4 text-sm text-zinc-400" style={{ animationDelay: "400ms" }}>Look first, then spend. · No credit card required.</p>
          </div>
        </section>

        {/* PREVIEW */}
        <section className="relative z-10 mx-auto -mt-24 max-w-6xl px-5 md:-mt-32">
          {/* Render-style aurora glow bleeding out from behind the mockup */}
          <div aria-hidden className="pointer-events-none absolute inset-x-[-6%] bottom-[-14%] top-[18%] -z-10 overflow-hidden">
            <div className="aurora absolute inset-0" />
          </div>
          <div className="mb-5 text-center">
            <p className="text-sm font-medium text-brand">See the science, live</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Watch a real product run through the engine</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-400">One product in, four real signal sources read, three AI modules scoring — a GO / WATCH / AVOID verdict out, with the evidence attached.</p>
          </div>
          <div className="rise-in relative overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-brand/25">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
              <span className="ml-3 rounded bg-white/5 px-3 py-1 text-xs text-muted">app.demandlens.com/engine</span>
            </div>
            <HeroScience />
          </div>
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
            <p className="mt-4 max-w-2xl text-zinc-400">From product demand validation to Shopify store audits and trending niche research, DemandLens answers every question in the ecommerce seller&apos;s journey — backed by real, verifiable evidence.</p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map(([icon, t, d, s, , points], i) => (
              <Reveal key={t} delay={i * 80}>
                <SpotCard className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand/15 text-brand transition group-hover:scale-110 group-hover:bg-brand/25"><Icon e={icon} /></span>
                    {s === "soon" && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">soon</span>}
                    {s === "live" && <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] text-emerald-400">live</span>}
                  </div>
                  <h3 className="mt-5 text-lg font-medium">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{d}</p>
                  <ul className="mt-4 space-y-1.5">
                    {points.map((p) => (
                      <li key={p} className="flex gap-2 text-[13px] leading-snug text-zinc-400"><span className="mt-0.5 text-emerald-400">✓</span>{p}</li>
                    ))}
                  </ul>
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
              <p className="mt-4 max-w-2xl text-zinc-400">No guesswork and no spreadsheets. Real public-interest signals go in, three AI modules do the science, and a clear, evidence-backed verdict comes out.</p>
            </Reveal>
            <Reveal className="mt-12"><Pipeline /></Reveal>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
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

        {/* CASE STUDY */}
        <CaseStudy />

        {/* WHY */}
        <section id="why" className="mx-auto max-w-7xl px-5 pb-24">
          <Reveal>
            <p className="text-sm font-medium text-brand">Why DemandLens</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">Not another product-list tool</h2>
            <p className="mt-4 max-w-2xl text-zinc-400">Other product research tools hand US sellers endless lists of “winning products.” DemandLens validates <i>your</i> choice — with a clear verdict and real, linked evidence you can check yourself.</p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map(([ic, t, d], i) => (
              <Reveal key={t} delay={i * 90}><SpotCard className="h-full p-6">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand/15 text-brand transition group-hover:scale-110 group-hover:bg-brand/25"><Icon e={ic} /></span>
                <h3 className="mt-4 font-medium">{t}</h3><p className="mt-2 text-sm text-zinc-400">{d}</p>
              </SpotCard></Reveal>
            ))}
          </div>

          {/* the demand dashboard, folded in from the old Why page */}
          <Reveal className="mt-16">
            <div className="text-center">
              <p className="text-sm font-medium text-brand">Your demand dashboard</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">Every number, with the evidence behind it</h3>
              <p className="mx-auto mt-3 max-w-2xl text-zinc-400">Demand index trend, GO / WATCH / AVOID mix, your top rising niches and the live public-interest sources powering each score — in one clean view built for US ecommerce sellers.</p>
            </div>
            <div className="relative mx-auto mt-8 max-w-5xl">
              <div aria-hidden className="pointer-events-none absolute inset-x-[-6%] bottom-0 top-[10%] -z-10 overflow-hidden"><div className="aurora absolute inset-0" /></div>
              <div className="rise-in relative overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-brand/25">
                <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
                  <span className="ml-3 rounded bg-white/5 px-3 py-1 text-xs text-muted">app.demandlens.com/overview</span>
                </div>
                <HeroDashboard />
              </div>
            </div>
          </Reveal>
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

        {/* SEO CONTENT */}
        <section className="mx-auto max-w-4xl px-5 pb-24">
          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">AI product demand research &amp; validation for US ecommerce sellers</h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-zinc-400">
              <p>DemandLens is an AI-powered demand intelligence and product research platform built for ecommerce sellers in the United States. Whether you run a Shopify store, sell on Amazon, Walmart or eBay, or you are starting a dropshipping business, DemandLens helps you validate a product and forecast demand before you spend a dollar on inventory or paid ads.</p>
              <p>Instead of scrolling endless lists of “winning products,” you enter the exact product or niche you care about and get a clear GO / WATCH / AVOID verdict, a 0–100 demand score, a 12-month demand trend and an ML lifecycle stage — emerging, growth, peaking, declining or saturated. Every number links to its real source, so you can verify the demand yourself instead of trusting a black box.</p>
              <p>Use DemandLens for US product demand research, winning product and niche research, Shopify store audits, trending product discovery, ecommerce demand forecasting and marketplace analysis across Amazon, Walmart and eBay — all in one platform. Look first, then spend.</p>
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
              <Link href="/app" className="btn-white group">Get started free <span aria-hidden className="transition group-hover:translate-x-1">›</span></Link>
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
