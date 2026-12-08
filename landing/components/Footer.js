import Link from "next/link";
import Logo from "./Logo";
import { footerCols } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">See demand before you spend. An AI-powered store &amp; demand intelligence platform.</p>
          <Link href="/app" className="btn-white mt-6 !py-2">Start free</Link>
        </div>
        {footerCols.map(([h, items]) => (
          <div key={h}>
            <h4 className="mb-3 text-sm font-semibold">{h}</h4>
            <ul className="space-y-2 text-sm text-muted">
              {items.map(([label, href]) => (
                <li key={label}><Link href={href} className="inline-block transition duration-200 hover:translate-x-1 hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-between gap-2 border-t border-line px-5 py-5 text-xs text-muted sm:flex-row sm:px-10">
        <p>© 2026 DemandLens · FYP BSSE-FYP-F26-001 · Superior University, Lahore</p>
        <p className="flex gap-4"><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></p>
      </div>

      {/* giant wordmark — full word, gently bleeding past the bottom edge */}
      <div className="relative select-none overflow-hidden px-4 pt-6" aria-hidden>
        <div className="brand-watermark pointer-events-none translate-y-[14%] text-center">DemandLens</div>
      </div>
    </footer>
  );
}
