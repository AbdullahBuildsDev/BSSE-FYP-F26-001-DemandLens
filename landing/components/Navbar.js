"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import Icon from "./Icon";
import { menus } from "@/lib/content";

const keys = ["services", "how"];
const underline = "relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-brand after:transition-all after:duration-300 hover:text-white hover:after:w-full";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [acc, setAcc] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  const close = () => { setActive(null); setOpen(false); };
  const solid = scrolled || open || active;
  const m = active ? menus[active] : null;

  return (
    <header onMouseLeave={() => setActive(null)} className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:pt-4">
      <div className="relative mx-auto max-w-5xl">
        {/* floating capsule */}
        <div className={`flex h-14 items-center justify-between rounded-full border py-2 pl-5 pr-2 transition duration-300 ${solid ? "border-white/10 bg-ink/80 shadow-xl shadow-black/40 backdrop-blur-xl" : "border-white/10 bg-ink/45 backdrop-blur-md"}`}>
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-6 text-sm text-zinc-300 lg:flex">
              {keys.map((k) => (
                <button key={k} onMouseEnter={() => setActive(k)} onClick={() => setActive(active === k ? null : k)}
                  className={`flex items-center gap-1.5 transition hover:text-white ${active === k ? "text-white" : ""}`}>
                  {menus[k].label}<span className={`text-[10px] transition duration-300 ${active === k ? "rotate-180 text-brand" : ""}`}>▾</span>
                </button>
              ))}
              <Link href="/why" onMouseEnter={() => setActive(null)} className={underline}>Why DemandLens</Link>
              <Link href="/blog" onMouseEnter={() => setActive(null)} className={underline}>Blog</Link>
              <Link href="/pricing" onMouseEnter={() => setActive(null)} className={underline}>Pricing</Link>
            </nav>
          </div>
          <div onMouseEnter={() => setActive(null)} className="hidden items-center gap-2 lg:flex">
            <Link href="/app" className={`px-2 text-sm text-zinc-300 ${underline}`}>Log in</Link>
            <Link href="/demo" className="rounded-full border border-line px-4 py-2 text-sm transition hover:border-brand/70 hover:bg-white/5">Request a demo</Link>
            <Link href="/app" className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:-translate-y-0.5 hover:bg-zinc-100">Start free</Link>
          </div>
          <button aria-label="Menu" onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden">
            <span className="text-lg">{open ? "✕" : "☰"}</span>
          </button>
        </div>

      {/* Desktop mega menu */}
      {m && (
        <div className="menu-in absolute inset-x-0 top-full mt-2 hidden overflow-hidden rounded-2xl border border-white/10 bg-ink/95 shadow-2xl shadow-black/60 backdrop-blur-xl lg:block">
          <div className="grid gap-8 px-6 py-8 lg:grid-cols-[1fr_2.4fr]">
            <div className="rounded-xl border border-line bg-gradient-to-br from-brand/25 to-transparent p-6">
              <h3 className="text-xl font-semibold">{m.intro.title}</h3>
              <p className="mt-2 text-sm text-zinc-300">{m.intro.text}</p>
              <Link href={m.intro.cta.href} onClick={close} className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">{m.intro.cta.label} ›</Link>
            </div>
            <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
              {m.items.map((it) => (
                <Link key={it.title} href={it.href} onClick={close} className="group flex gap-4 rounded-lg p-3 transition hover:bg-white/5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand/15 text-brand transition group-hover:scale-110 group-hover:bg-brand/25"><Icon e={it.icon} className="h-5 w-5" /></span>
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium transition group-hover:text-brand">
                      {it.title}{it.status === "Coming soon" && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-normal text-zinc-300">soon</span>}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">{it.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {open && (
        <div className="menu-in absolute inset-x-0 top-full mt-2 max-h-[80vh] overflow-y-auto rounded-2xl border border-white/10 bg-ink/95 px-5 pb-5 shadow-2xl shadow-black/60 backdrop-blur-xl lg:hidden">
          {keys.map((k) => (
            <div key={k} className="border-b border-white/5">
              <button onClick={() => setAcc(acc === k ? null : k)} className="flex w-full items-center justify-between py-3 text-zinc-200">
                {menus[k].label}<span className={`text-xs transition ${acc === k ? "rotate-180" : ""}`}>▾</span>
              </button>
              {acc === k && (
                <div className="pb-3">
                  {menus[k].items.map((it) => (
                    <Link key={it.title} href={it.href} onClick={close} className="flex items-center gap-3 rounded-md px-2 py-2.5 text-sm text-zinc-300 hover:bg-white/5">
                      <span className="text-brand"><Icon e={it.icon} className="h-5 w-5" /></span>{it.title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <Link href="/why" onClick={close} className="block border-b border-white/5 py-3 text-zinc-200">Why DemandLens</Link>
          <Link href="/blog" onClick={close} className="block border-b border-white/5 py-3 text-zinc-200">Blog</Link>
          <Link href="/pricing" onClick={close} className="block border-b border-white/5 py-3 text-zinc-200">Pricing</Link>
          <div className="mt-4 grid gap-2">
            <Link href="/app" className="btn-ghost">Log in</Link>
            <Link href="/demo" className="btn-ghost">Request a demo</Link>
            <Link href="/app" className="btn-white">Start free</Link>
          </div>
        </div>
      )}
      </div>
    </header>
  );
}
