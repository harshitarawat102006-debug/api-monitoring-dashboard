import { useState, useMemo } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import NotificationBell from "./NotificationBell";

function computeDateRangeLabel() {
  const today = new Date();
  const start = new Date();
  start.setDate(today.getDate() - 6);

  const fmt = (d) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const startLabel = fmt(start);
  const endLabel = fmt(today);
  return `${startLabel} - ${endLabel}, ${today.getFullYear()}`;
}

export default function Navbar({
  title = "Dashboard",
  subtitle = "Real-time overview of your API endpoints",
  downMonitors = [],
  onSelectMonitor,
}) {
  const [rangeOpen, setRangeOpen] = useState(false);
  const dateRange = useMemo(() => computeDateRangeLabel(), []);

  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
      <div>
        <h1 className="font-display font-semibold text-3xl text-ink-primary">{title}</h1>
        <p className="text-sm text-ink-muted mt-1">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setRangeOpen((v) => !v)}
          className="flex items-center gap-2 bg-surface border border-border rounded-lg px-3.5 py-2.5 text-sm text-ink-primary hover:border-ink-faint transition-colors"
        >
          <Calendar size={15} className="text-brand" />
          {dateRange}
          <ChevronDown size={14} className="text-ink-muted" />
        </button>

        <NotificationBell downMonitors={downMonitors} onSelect={onSelectMonitor} />
      </div>
    </div>
  );
}