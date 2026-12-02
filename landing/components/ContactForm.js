"use client";
import { useState } from "react";

export default function ContactForm() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = (e) => { e.preventDefault(); setBusy(true); setTimeout(() => { setBusy(false); setDone(true); }, 900); };
  if (done) return (
    <div className="fade-up mx-auto max-w-xl rounded-xl border border-brand/50 bg-panel p-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-400/15 text-2xl text-emerald-400">✓</div>
      <h3 className="mt-5 text-xl font-semibold">Message sent</h3>
      <p className="mt-2 text-sm text-zinc-400">Thanks for reaching out. We will reply soon.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 rounded-xl border border-line bg-panel p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-1.5 block text-sm text-zinc-300">Name</label><input required className="input" placeholder="Your name" /></div>
        <div><label className="mb-1.5 block text-sm text-zinc-300">Email</label><input required type="email" className="input" placeholder="you@company.com" /></div>
      </div>
      <div><label className="mb-1.5 block text-sm text-zinc-300">Message</label><textarea required rows={5} className="input h-auto py-3" placeholder="How can we help?" /></div>
      <button disabled={busy} className="btn-brand w-full">{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
