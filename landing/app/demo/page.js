import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import SpotCard from "@/components/SpotCard";
import DemoPlayer from "@/components/DemoPlayer";
import DemoForm from "@/components/DemoForm";

export const metadata = { title: "Watch demo — DemandLens" };

const points = [
  ["⚡", "Results in seconds", "Type a product and get a verdict without spreadsheets or guesswork."],
  ["🔗", "Evidence you can verify", "Each score comes from real signals, so you can check the proof yourself."],
  ["📈", "Trend and lifecycle", "See if demand is rising and whether the product is already saturated."],
];

export default function Demo() {
  return (
    <>
      <Navbar />
      <main>
        <section className="grain relative isolate overflow-hidden pt-36 pb-16 text-center">
          <div className="glow absolute inset-x-0 bottom-0 -z-10 h-full opacity-60" />
          <div className="mx-auto max-w-3xl px-5">
            <p className="fade-up mb-5 inline-block rounded-full border border-line bg-panel/80 px-4 py-1.5 text-xs text-zinc-300">▶ Product demo</p>
            <h1 className="fade-up text-4xl font-semibold tracking-tight md:text-6xl" style={{ animationDelay: "100ms" }}>See DemandLens <span className="text-gradient">in action</span></h1>
            <p className="fade-up mx-auto mt-5 max-w-xl text-lg text-zinc-300" style={{ animationDelay: "200ms" }}>Watch how a seller checks a product&apos;s demand in three simple steps.</p>
            <div className="fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "300ms" }}>
              <Link href="https://demandlens.pages.dev/app" className="btn-white group">Start free <span aria-hidden className="transition group-hover:translate-x-1">›</span></Link>
              <a href="#request" className="btn-ghost bg-black/30">Request a live demo</a>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 pb-20">
          <Reveal><DemoPlayer /></Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {points.map(([ic, t, d], i) => (
              <Reveal key={t} delay={i * 100}><SpotCard className="h-full p-6"><span className="text-3xl">{ic}</span><h3 className="mt-4 font-medium">{t}</h3><p className="mt-2 text-sm text-zinc-400">{d}</p></SpotCard></Reveal>
            ))}
          </div>
        </section>

        <section id="request" className="mx-auto max-w-5xl scroll-mt-24 px-5 pb-24">
          <div className="grid items-start gap-10 md:grid-cols-2">
            <Reveal>
              <p className="text-sm font-medium text-brand">Request a demo</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Want a personal walkthrough?</h2>
              <p className="mt-4 text-zinc-400">Tell us about your store and we will show you how DemandLens can help you decide what to sell.</p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-300"><li>✓ A short, guided session</li><li>✓ Your own product ideas analyzed live</li><li>✓ No credit card required</li></ul>
            </Reveal>
            <Reveal delay={120}><DemoForm /></Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
