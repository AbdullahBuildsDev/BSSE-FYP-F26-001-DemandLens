"use client";
import { useState } from "react";

export default function DemoForm() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  function submit(e) { e.preventDefault(); setBusy(true); setTimeout(() => { setBusy(false); setDone(true); }, 900); }

  if (done) {
    return (
      <div className="fade-up rounded-xl border border-brand/50 bg-panel p-10 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-400/15 text-2xl text-emerald-400">✓</div>
        <h3 className="mt-5 text-xl font-semibold">Thanks, your request is in</h3>
        <p className="mt-2 text-sm text-zinc-400">Our team will contact you soon to schedule a personal demo.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-line bg-panel p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-1.5 block text-sm text-zinc-300">Full name</label><input required className="input" placeholder="Your name" /></div>
        <div><label className="mb-1.5 block text-sm text-zinc-300">Work email</label><input required type="email" className="input" placeholder="you@company.com" /></div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm text-zinc-300">Where do you sell?</label>
        <select className="input" defaultValue="Shopify">
          {["Shopify", "eBay", "Walmart", "Amazon", "Other"].map((o) => <option key={o} className="bg-panel">{o}</option>)}
        </select>
      </div>
      <div><label className="mb-1.5 block text-sm text-zinc-300">What would you like to see?</label>
        <textarea rows={4} className="input h-auto py-3" placeholder="Tell us about your store or products…" /></div>
      <button disabled={busy} className="btn-brand w-full">{busy ? "Sending…" : "Request a demo"}</button>
      <p className="text-center text-xs text-muted">No credit card required.</p>
    </form>
  );
}
