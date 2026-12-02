"use client";
import { useRef } from "react";

export default function SpotCard({ children, className = "" }) {
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--x", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--y", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onMouseMove={move}
      className={`group relative overflow-hidden rounded-xl border border-line bg-panel transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:shadow-xl hover:shadow-brand/10 ${className}`}>
      <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-300 group-hover:opacity-100"
        style={{ background: "radial-gradient(380px circle at var(--x) var(--y), rgba(124,92,255,.2), transparent 45%)" }} />
      <div className="relative">{children}</div>
    </div>
  );
}
