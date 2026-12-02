import Link from "next/link";

export default function Logo({ size = 32 }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/demandlens-icon.svg" alt="DemandLens logo" width={size} height={size} className="rounded-lg" />
      <span className="text-xl font-semibold tracking-tight">DemandLens</span>
    </Link>
  );
}
