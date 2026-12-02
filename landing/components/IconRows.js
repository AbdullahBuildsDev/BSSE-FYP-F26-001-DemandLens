const ROWS = [
  { top: "10%", dir: "l", dur: 60, icons: ["📈", "🛒", "🏷️", "🔍", "📦", "🦉", "💬", "⚡", "📊", "🔥", "🧠", "🌐"] },
  { top: "24%", dir: "r", dur: 75, icons: ["💳", "🎯", "🚚", "✅", "🛍️", "🔎", "📣", "🧾", "💡", "📉", "🏪", "🤖"] },
  { top: "73%", dir: "r", dur: 68, icons: ["🔥", "📦", "🧠", "🏷️", "📈", "💬", "🌐", "🛒", "⚡", "📊", "🎯", "🔍"] },
  { top: "86%", dir: "l", dur: 52, icons: ["🚚", "💡", "✅", "🛍️", "💳", "🦉", "📣", "🧾", "📉", "🏪", "🤖", "🔎"] },
];

export default function IconRows() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {ROWS.map((r, ri) => (
        <div key={ri} className="fade-x absolute inset-x-0" style={{ top: r.top }}>
          <div className="flex w-max" style={{ animation: `${r.dir === "l" ? "marquee" : "marqueeRev"} ${r.dur}s linear infinite` }}>
            {[...r.icons, ...r.icons, ...r.icons, ...r.icons].map((ic, i) => (
              <span key={i} className="mx-8 inline-block text-4xl opacity-70 md:mx-12 md:text-5xl"
                style={{ animation: `float ${4 + (i % 5)}s ease-in-out ${-(i % 7)}s infinite` }}>{ic}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
