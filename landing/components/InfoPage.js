import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Reveal from "./Reveal";
import SpotCard from "./SpotCard";
import ContactForm from "./ContactForm";
import Icon from "./Icon";

export default function InfoPage({ badge, title, intro, bullets, sections = [], cards, cardsTitle, cta, form, preview, previewLabel = "app.demandlens.com", previewCaption, extra }) {
  return (
    <>
      <Navbar />
      <main>
        <section className="grain relative isolate overflow-hidden pt-36 pb-16 text-center md:pb-20">
          <div className="glow absolute inset-x-0 bottom-0 -z-10 h-full opacity-50" />
          <div className="mx-auto max-w-3xl px-5">
            {badge && <p className="fade-up mb-5 inline-block rounded-full border border-line bg-panel/80 px-4 py-1.5 text-xs text-zinc-300">{badge}</p>}
            <h1 className="fade-up text-4xl font-semibold tracking-tight md:text-6xl" style={{ animationDelay: "100ms" }}>{title}</h1>
            <p className="fade-up mx-auto mt-5 max-w-2xl text-lg text-zinc-300" style={{ animationDelay: "200ms" }}>{intro}</p>
            {cta && (
              <div className="fade-up mt-8" style={{ animationDelay: "300ms" }}>
                <Link href={cta.href} className="btn-white group">{cta.label} <span aria-hidden className="transition group-hover:translate-x-1">›</span></Link>
              </div>
            )}
          </div>
        </section>
        {preview && (
          <section className="relative z-10 mx-auto -mt-4 max-w-5xl px-5 pb-6">
            <div aria-hidden className="pointer-events-none absolute inset-x-[-6%] bottom-0 top-[10%] -z-10 overflow-hidden"><div className="aurora absolute inset-0" /></div>
            <div className="rise-in relative overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl shadow-brand/25">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" /><span className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
                <span className="ml-3 rounded bg-white/5 px-3 py-1 text-xs text-muted">{previewLabel}</span>
              </div>
              {preview}
            </div>
            {previewCaption && <p className="mt-3 text-center text-sm text-zinc-400">{previewCaption}</p>}
          </section>
        )}
        <section className="mx-auto max-w-5xl space-y-16 px-5 pb-24">
          {bullets && (
            <Reveal>
              <h2 className="text-2xl font-semibold">What you get</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {bullets.map((b) => <li key={b} className="rounded-lg border border-line bg-panel px-5 py-4 text-sm text-zinc-300 transition hover:border-brand/60"><span className="mr-2 text-emerald-400">✓</span>{b}</li>)}
              </ul>
            </Reveal>
          )}
          {sections.map((s) => (
            <Reveal key={s.heading}><h2 className="text-2xl font-semibold">{s.heading}</h2><p className="mt-3 max-w-3xl leading-relaxed text-zinc-400">{s.text}</p></Reveal>
          ))}
          {cards && (
            <div>
              {cardsTitle && <h2 className="text-2xl font-semibold">{cardsTitle}</h2>}
              <div className={`${cardsTitle ? "mt-6 " : ""}grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
                {cards.map((c, i) => {
                  const inner = (
                    <SpotCard className="h-full p-6">
                      <div className="flex items-center justify-between">
                        <span className="grid h-11 w-11 place-items-center rounded-lg bg-brand/15 text-brand transition group-hover:scale-110"><Icon e={c.icon} /></span>
                        {(c.badge || c.status) && <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">{c.badge || c.status}</span>}
                      </div>
                      <h3 className="mt-5 text-lg font-medium">{c.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{c.text || c.desc}</p>
                      {c.href && <span className="mt-4 inline-block text-sm text-brand">Learn more <span className="inline-block transition group-hover:translate-x-1">›</span></span>}
                    </SpotCard>
                  );
                  return <Reveal key={c.title} delay={i * 80}>{c.href ? <Link href={c.href} className="block h-full">{inner}</Link> : inner}</Reveal>;
                })}
              </div>
            </div>
          )}
          {form === "contact" && <Reveal><ContactForm /></Reveal>}
          {extra}
        </section>
      </main>
      <Footer />
    </>
  );
}
