/* Clean monoline icon set (stroke = currentColor) — replaces childish emojis.
   Keyed by the emoji that content.js already uses, so render spots can pass
   the existing `icon` string; unmapped keys fall back to the raw emoji. */

const P = {
  // 📈 Demand Research — rising line chart
  "📈": <><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 14 3.5-4 3 2.5L20 6" /><path d="M20 6v3.5" /><path d="M20 6h-3.5" /></>,
  // 🧾 Store Audit — storefront
  "🧾": <><path d="M4 9h16l-1-4H5L4 9Z" /><path d="M5 9v10h14V9" /><path d="M4 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" /><path d="M9 19v-5h4v5" /></>,
  // 🔥 Trending — flame
  "🔥": <><path d="M12 3c.7 2.6-.8 4-2 5.2C8.4 9.9 7 11.4 7 14a5 5 0 0 0 10 0c0-1.8-.7-3.2-1.7-4.3-.3 1-.9 1.7-1.8 2C14.3 9 14 6.5 12 3Z" /></>,
  // 🚚 Sourcing — delivery truck
  "🚚": <><path d="M3 6.5h10v8H3z" /><path d="M13 9h4l3 3v2.5h-7z" /><circle cx="7" cy="17" r="1.6" /><circle cx="17" cy="17" r="1.6" /><path d="M3 14.5h.5M8.6 17h6.8" /></>,
  // 🛠️ Product Improvement — wrench
  "🛠️": <><path d="M14.5 6a3.5 3.5 0 0 0-4.6 4.2l-5 5a1.8 1.8 0 0 0 2.5 2.5l5-5A3.5 3.5 0 0 0 18 8.5l-2.2 2.2-2-2L16 6.5a3.6 3.6 0 0 0-1.5-.5Z" /></>,
  // 🤖 AI modules — chip / cpu
  "🤖": <><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M10 11h4v4h-4z" /><path d="M9 4v2M12 4v2M15 4v2M9 18v2M12 18v2M15 18v2M4 9h2M4 12h2M4 15h2M18 9h2M18 12h2M18 15h2" /></>,
  // ⌨️ Enter or connect — type cursor
  "⌨️": <><path d="M7 5h3M14 5h3M12 5v14M7 19h3M14 19h3" /><path d="M5 9H4a0 0 0 0 0 0 0v6M19 9h1v6" /></>,
  // 📡 Read signals — broadcast waves
  "📡": <><circle cx="12" cy="12" r="2" /><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M6 6a8 8 0 0 0 0 12M18 6a8 8 0 0 1 0 12" /></>,
  // ✅ Get verdict — check circle
  "✅": <><circle cx="12" cy="12" r="8.5" /><path d="m8.5 12 2.5 2.5L16 9" /></>,
  // ▶️ Watch demo — play
  "▶️": <><circle cx="12" cy="12" r="8.5" /><path d="M10 9l5 3-5 3V9Z" fill="currentColor" stroke="none" /></>,
  // 🎯 Validation-first — target
  "🎯": <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /></>,
  // 🔗 Evidence-backed — link
  "🔗": <><path d="M10 14a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8" /><path d="M14 10a3.5 3.5 0 0 0-5 0l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16" /></>,
  // 📉 ML lifecycle — activity pulse
  "📉": <><path d="M4 12h3l2-5 3 10 2-5h6" /></>,
  // 🧭 Full journey — compass
  "🧭": <><circle cx="12" cy="12" r="8.5" /><path d="m15 9-2 4-4 2 2-4 4-2Z" fill="currentColor" stroke="none" /></>,
  // 🔎 Search / input — magnifier
  "🔎": <><circle cx="11" cy="11" r="6" /><path d="m20 20-3.5-3.5" /></>,
  // 🧠 AI — spark
  "🧠": <><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="M12 8.5 13 11l2.5 1-2.5 1-1 2.5-1-2.5L8.5 12 11 11 12 8.5Z" fill="currentColor" stroke="none" /></>,
};

export default function Icon({ e, className = "h-[22px] w-[22px]" }) {
  const body = P[e];
  if (!body) return <span className="text-2xl leading-none">{e}</span>;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {body}
    </svg>
  );
}
