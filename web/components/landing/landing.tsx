"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Radar, Store, TrendingUp, ArrowLeftRight, Sparkles, Brain,
  ArrowRight, Play, Check, ShieldCheck, Target, Search, Map, ChevronDown,
} from "lucide-react";

/* scroll reveal helper */
function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ---------- NAV ---------- */
function Nav() {
  const links = ["Services", "How it works", "Pricing", "About"];
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1180px] items-center gap-8 px-6">
        <Link href="/" className="flex items-center gap-2 font-[family-name:var(--font-sora)] text-xl font-bold">
          🦉 Demand<span className="text-teal">Lens</span>
        </Link>
        <nav className="hidden items-center gap-7 text-[14.5px] font-medium text-muted md:flex">
          {links.map((l) => (
            <a key={l} href="#" className="flex items-center gap-1 transition-colors hover:text-ink">
              {l} {l === "Services" && <ChevronDown className="size-3.5 text-faint" />}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2.5">
          <Link href="/app" className="rounded-[11px] px-4 py-2.5 text-[14.5px] font-semibold text-ink transition-colors hover:text-teal">
            Log in
          </Link>
          <Link href="/app" className="flex items-center gap-1.5 rounded-[11px] bg-teal px-5 py-2.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-teal-dark">
            Get started <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ---------- HERO ---------- */
function Hero() {
  return (
    <section className="relative overflow-hidden" style={{
      background:
        "radial-gradient(1000px 440px at 80% -10%, rgba(13,148,136,.14), transparent 60%)," +
        "radial-gradient(760px 380px at 5% 0%, rgba(13,148,136,.07), transparent 60%), var(--color-bg)",
    }}>
      <div className="mx-auto max-w-[1180px] px-6 pb-20 pt-20 text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full bg-teal-soft px-4 py-2 text-[13px] font-semibold text-teal-dark"
        >
          ◎ AI-powered demand intelligence
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05 }}
          className="mx-auto max-w-[760px] font-[family-name:var(--font-sora)] text-[clamp(38px,6vw,62px)] font-extrabold leading-[1.05] tracking-tight text-ink"
        >
          See demand <span className="text-teal">before</span> you spend.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12 }}
          className="mx-auto mt-5 max-w-[560px] text-[18px] leading-relaxed text-muted"
        >
          DemandLens tells you what to sell and advertise — with real evidence — before you waste a rupee on the wrong product.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.19 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/app" className="flex items-center gap-2 rounded-xl bg-teal px-7 py-3.5 text-[15.5px] font-semibold text-white transition-colors hover:bg-teal-dark">
            Start free <ArrowRight className="size-4" />
          </Link>
          <a href="#how" className="flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3.5 text-[15.5px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal-dark">
            <Play className="size-4" /> Watch demo
          </a>
        </motion.div>
        <p className="mt-4 text-[13.5px] text-faint">Dekho, phir kharcho. · No credit card required.</p>

        {/* product screenshot */}
        <motion.div
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-14 max-w-[1000px] overflow-hidden rounded-2xl border border-line bg-white shadow-[0_40px_80px_rgba(15,27,45,.14)]"
        >
          <div className="flex items-center gap-1.5 border-b border-line bg-[#fcfdfe] px-4 py-3">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
            <span className="ml-3 text-xs text-faint">app.demandlens.com</span>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/dashboard-preview.jpg" alt="DemandLens dashboard" className="block w-full" />
        </motion.div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[13.5px] text-muted">
          <span><b className="font-[family-name:var(--font-sora)] text-ink">GO / WATCH / AVOID</b> verdicts</span>
          <span><b className="font-[family-name:var(--font-sora)] text-ink">92%</b> ML lifecycle accuracy</span>
          <span><b className="font-[family-name:var(--font-sora)] text-ink">4</b> evidence sources</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- SERVICES ---------- */
const SERVICES = [
  { icon: Radar, title: "Demand Research", desc: "Enter any product → a GO / WATCH / AVOID verdict with demand score, trend and evidence.", soon: false },
  { icon: Store, title: "Store Audit", desc: "Connect Shopify / eBay → see bestsellers, dead stock, pricing & SEO issues instantly.", soon: true },
  { icon: TrendingUp, title: "Trending", desc: "Browse what's rising right now across marketplaces and social — before it saturates.", soon: true },
  { icon: ArrowLeftRight, title: "Sourcing Intelligence", desc: "Niche → top products → price-compare across AliExpress, Walmart & more → best margin.", soon: true },
  { icon: Sparkles, title: "Product Improvement", desc: "Compare your product against market standards and get clear improvement recommendations.", soon: true },
];

function Services() {
  return (
    <section className="bg-bg py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <Reveal className="text-center">
          <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-teal">One platform · 5 services</p>
          <h2 className="font-[family-name:var(--font-sora)] text-[clamp(28px,4vw,38px)] font-extrabold text-ink">
            Everything a seller needs — before they spend
          </h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[17px] text-muted">
            Connect your store or enter a product. DemandLens answers every question in the seller&apos;s journey.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {SERVICES.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <div className="group h-full rounded-2xl border border-line bg-white p-7 transition-all hover:-translate-y-1 hover:border-[#d4ddea] hover:shadow-[0_20px_40px_rgba(15,27,45,.08)]">
                <div className="mb-4 grid size-12 place-items-center rounded-xl bg-teal-soft text-teal-dark">
                  <s.icon className="size-6" />
                </div>
                <h3 className="font-[family-name:var(--font-sora)] text-[19px] font-bold text-ink">
                  {s.title}
                  {s.soon && <span className="ml-2 rounded-full bg-teal-soft px-2 py-0.5 align-middle text-[10px] font-bold uppercase text-teal-dark">soon</span>}
                </h3>
                <p className="mt-2 text-[14.5px] text-muted">{s.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-semibold text-teal group-hover:gap-2 transition-all">
                  Explore <ArrowRight className="size-4" />
                </span>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.3}>
            <div className="flex h-full flex-col justify-center rounded-2xl bg-navy p-7 text-white">
              <div className="mb-4 grid size-12 place-items-center rounded-xl bg-white/10 text-[#5EEAD4]">
                <Brain className="size-6" />
              </div>
              <h3 className="font-[family-name:var(--font-sora)] text-[19px] font-bold">3 AI modules inside</h3>
              <p className="mt-2 text-[14.5px] text-slate-400">Demand Radar (LLM), Lifecycle Classifier (ML, 92%), Niche Recommender (embeddings).</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- HOW IT WORKS ---------- */
const STEPS = [
  { n: 1, title: "Enter or connect", desc: "Type a product/niche, or connect your Shopify / eBay store in one click." },
  { n: 2, title: "We read the signals", desc: "Search demand, trends, competitor ads and buyer conversations — aggregated & scored." },
  { n: 3, title: "Get a verdict + evidence", desc: "A clear GO / WATCH / AVOID with the proof behind it — before you spend." },
];
function How() {
  return (
    <section id="how" className="py-24">
      <div className="mx-auto max-w-[1180px] px-6">
        <Reveal className="text-center">
          <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-teal">How it works</p>
          <h2 className="font-[family-name:var(--font-sora)] text-[clamp(28px,4vw,38px)] font-extrabold text-ink">From guess to decision in seconds</h2>
          <p className="mx-auto mt-3 max-w-[560px] text-[17px] text-muted">No spreadsheets, no guesswork. Real signals → a clear verdict.</p>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.08} className="text-center">
              <div className="mx-auto mb-5 grid size-14 place-items-center rounded-full bg-navy font-[family-name:var(--font-sora)] text-xl font-extrabold text-white">{s.n}</div>
              <h3 className="font-[family-name:var(--font-sora)] text-[19px] font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-[14.5px] text-muted">{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- WHY ---------- */
const WHY = [
  { icon: Target, title: "Validation-first", desc: "Check your own product, don't just scroll endless lists." },
  { icon: Search, title: "Evidence-backed", desc: "Every verdict links to the real source — verify it yourself." },
  { icon: Brain, title: "ML lifecycle", desc: "Know if you're too late — emerging to saturated, classified by ML." },
  { icon: Map, title: "Full journey", desc: "Sell it? Too late? What next? — all in one platform." },
];
function Why() {
  return (
    <section className="bg-navy py-24 text-white">
      <div className="mx-auto max-w-[1180px] px-6">
        <Reveal className="text-center">
          <p className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-[#5EEAD4]">Why DemandLens</p>
          <h2 className="font-[family-name:var(--font-sora)] text-[clamp(28px,4vw,38px)] font-extrabold">Not another product-list tool</h2>
          <p className="mx-auto mt-3 max-w-[560px] text-[17px] text-slate-400">Others help you browse winners. DemandLens validates <em className="not-italic text-[#5EEAD4]">your</em> choice — with proof.</p>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-4">
          {WHY.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.06}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <f.icon className="mb-3 size-6 text-[#5EEAD4]" />
                <h3 className="font-[family-name:var(--font-sora)] text-[16.5px] font-bold">{f.title}</h3>
                <p className="mt-1.5 text-[13.5px] text-slate-400">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- CTA + FOOTER ---------- */
function CTA() {
  return (
    <section className="bg-gradient-to-br from-teal to-teal-dark py-20 text-center text-white">
      <div className="mx-auto max-w-[1180px] px-6">
        <Reveal>
          <h2 className="font-[family-name:var(--font-sora)] text-[clamp(28px,4vw,40px)] font-extrabold">Stop guessing. Start deciding.</h2>
          <p className="mx-auto mt-3 max-w-[480px] text-[18px] opacity-95">Join sellers who check demand before they spend.</p>
          <Link href="/app" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-[16px] font-semibold text-ink transition-transform hover:scale-[1.02]">
            Get started free <ArrowRight className="size-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  const cols = [
    { h: "Product", items: ["Demand Research", "Store Audit", "Trending", "Sourcing"] },
    { h: "Company", items: ["About", "How it works", "Pricing", "Contact"] },
    { h: "Resources", items: ["Blog", "Docs", "Case studies", "Support"] },
  ];
  return (
    <footer className="bg-[#0b1220] py-12 text-[14px] text-slate-400">
      <div className="mx-auto max-w-[1180px] px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <div className="mb-3 font-[family-name:var(--font-sora)] text-lg font-bold text-white">🦉 Demand<span className="text-[#5EEAD4]">Lens</span></div>
            <p className="max-w-[260px]">See demand before you spend. An AI-powered store &amp; demand intelligence platform.</p>
          </div>
          {cols.map((c) => (
            <div key={c.h}>
              <h4 className="mb-3.5 font-[family-name:var(--font-sora)] text-[15px] text-white">{c.h}</h4>
              {c.items.map((it) => <a key={it} href="#" className="mb-2 block transition-colors hover:text-white">{it}</a>)}
            </div>
          ))}
        </div>
        <div className="mt-9 flex flex-col justify-between gap-2 border-t border-white/[0.08] pt-5 text-[13px] text-slate-500 md:flex-row">
          <span>© 2026 DemandLens · FYP BSSE-FYP-F26-001 · Superior University, Lahore</span>
          <span>Privacy · Terms</span>
        </div>
      </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div className="bg-white">
      <Nav />
      <Hero />
      <Services />
      <How />
      <Why />
      <CTA />
      <Footer />
    </div>
  );
}
