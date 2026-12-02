"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import Chart from "@/components/Chart";
import Counter from "@/components/Counter";

export default function Login() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = (e) => { e?.preventDefault(); setBusy(true); setTimeout(() => router.push("/app"), 800); };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 md:px-16">
        <Logo />
        <div className="fade-up mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-semibold tracking-tight">Log in to DemandLens</h1>
          <p className="mt-2 text-zinc-400">Welcome back. Check demand before you spend.</p>
          <button onClick={go} className="btn-ghost mt-8 w-full"><span className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs font-bold text-black">G</span> Continue with Google</button>
          <div className="my-6 flex items-center gap-4 text-xs text-muted"><span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" /></div>
          <form onSubmit={go} className="space-y-4">
            <div><label className="mb-1.5 block text-sm text-zinc-300">Email</label><input required type="email" className="input" placeholder="you@company.com" /></div>
            <div>
              <div className="mb-1.5 flex justify-between text-sm"><label className="text-zinc-300">Password</label><a href="#" className="text-brand hover:underline">Forgot password?</a></div>
              <div className="relative">
                <input required type={show ? "text" : "password"} className="input pr-16" placeholder="Enter your password" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-white">{show ? "Hide" : "Show"}</button>
              </div>
            </div>
            <button disabled={busy} className="btn-brand w-full">{busy ? "Logging in…" : "Log in"}</button>
          </form>
          <p className="mt-6 text-center text-sm text-zinc-400">New to DemandLens? <Link href="/app" className="text-brand hover:underline">Start free</Link></p>
        </div>
      </div>

      <div className="grain relative isolate hidden items-center justify-center overflow-hidden border-l border-line bg-panel lg:flex">
        <div className="glow absolute inset-x-0 bottom-0 -z-10 h-full" />
        <div className="w-full max-w-lg px-10">
          <div className="rounded-2xl border border-line bg-ink/80 p-6 shadow-2xl shadow-brand/30 backdrop-blur" style={{ animation: "float 6s ease-in-out infinite" }}>
            <div className="flex items-center justify-between"><p className="text-sm font-medium">ergonomic office chair</p><span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-400">GO</span></div>
            <p className="mt-3 text-4xl font-semibold"><Counter to={87} /><span className="text-base text-muted"> / 100</span></p>
            <div className="mt-4"><Chart data={[30, 38, 35, 48, 52, 49, 62, 70, 66, 78, 85, 92]} height={150} /></div>
          </div>
          <h2 className="mt-10 text-2xl font-semibold">See demand before you spend.</h2>
          <p className="mt-2 text-zinc-300">A clear GO / WATCH / AVOID verdict, backed by real evidence.</p>
        </div>
      </div>
    </div>
  );
}
