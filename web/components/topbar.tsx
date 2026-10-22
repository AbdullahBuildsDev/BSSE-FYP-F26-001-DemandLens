export function Topbar({
  crumb = "Demand Research",
  online,
}: {
  crumb?: string;
  online?: boolean;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-[60px] items-center gap-4 border-b border-line bg-surface px-7">
      <div className="flex items-center gap-2 text-[13.5px] text-muted">
        <span>Intelligence</span>
        <span className="text-faint">/</span>
        <b className="font-semibold text-ink">{crumb}</b>
      </div>
      <div className="ml-auto flex items-center gap-3.5">
        <span className="flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1.5 text-[12.5px] text-muted">
          <span
            className={`size-2 rounded-full ${
              online === undefined
                ? "bg-faint"
                : online
                  ? "bg-go shadow-[0_0_0_3px_rgba(13,148,136,0.15)]"
                  : "bg-avoid"
            }`}
          />
          API {online === undefined ? "" : online ? "online" : "offline"}
        </span>
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-teal to-teal-dark text-[13px] font-bold text-white">
          A
        </span>
      </div>
    </header>
  );
}
