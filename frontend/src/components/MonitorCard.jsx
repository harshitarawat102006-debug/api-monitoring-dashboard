import { MoreVertical, Pause, Play, Trash2, Pencil } from "lucide-react";
import { useState } from "react";
import StatusPulse from "./StatusPulse";

const statusConfig = {
  UP: { label: "Operational", text: "text-signal-up", dot: "bg-signal-up" },
  DOWN: { label: "Down", text: "text-signal-down", dot: "bg-signal-down" },
  PAUSED: { label: "Paused", text: "text-ink-muted", dot: "bg-signal-idle" },
  PENDING: { label: "Pending", text: "text-signal-warn", dot: "bg-signal-warn" },
};

const ACCENT_PALETTE = [
  { bg: "bg-sky-500/15", text: "text-sky-400" },
  { bg: "bg-amber-500/15", text: "text-amber-400" },
  { bg: "bg-violet-500/15", text: "text-violet-400" },
  { bg: "bg-rose-500/15", text: "text-rose-400" },
  { bg: "bg-orange-500/15", text: "text-orange-400" },
  { bg: "bg-emerald-500/15", text: "text-emerald-400" },
];

function accentFor(id) {
  const sum = String(id).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return ACCENT_PALETTE[sum % ACCENT_PALETTE.length];
}

function MiniSparkline({ data }) {
  if (!data || data.length === 0) {
    return <div className="w-16 h-4 flex items-center text-[10px] text-ink-faint font-mono">—</div>;
  }
  const max = Math.max(...data.map((d) => d.responseTime), 1);
  return (
    <div className="flex items-end gap-[2px] h-4 w-16">
      {data.slice(-8).map((point, i) => (
        <div
          key={i}
          className={`w-1 rounded-sm origin-bottom animate-barGrow ${point.success ? "bg-signal-up" : "bg-signal-down"
            }`}
          style={{ height: `${Math.max(20, (point.responseTime / max) * 100)}%`, animationDelay: `${i * 30}ms` }}
        />
      ))}
    </div>
  );
}

function uptimePct(monitor) {
  if (typeof monitor.uptime === "number") return monitor.uptime.toFixed(1);
  if (!monitor.sparkline || monitor.sparkline.length === 0) return monitor.status === "UP" ? "100.0" : "0.0";
  const ok = monitor.sparkline.filter((p) => p.success).length;
  return ((ok / monitor.sparkline.length) * 100).toFixed(1);
}

function lastResponseTime(monitor) {
  if (!monitor.sparkline || monitor.sparkline.length === 0) return "-";
  const last = monitor.sparkline[monitor.sparkline.length - 1];
  return last.success ? `${last.responseTime} ms` : "-";
}

export default function MonitorCard({ monitor, onPause, onDelete, onView, onEdit, justUpdated }) {
  const cfg = statusConfig[monitor.status] || statusConfig.PENDING;
  const accent = accentFor(monitor._id);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <tr
      onClick={() => onView(monitor)}
      className={`border-b border-border last:border-0 hover:bg-surfaceHover/60 transition-colors cursor-pointer animate-fadeInUp ${justUpdated ? "animate-flashRing" : ""
        }`}
    >
      <td className="py-4 pl-1">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg ${accent.bg} ${accent.text} flex items-center justify-center font-display font-semibold text-sm shrink-0`}>
            {monitor.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-ink-primary truncate">{monitor.name}</div>
            <div className="text-xs text-ink-muted font-mono truncate">{monitor.url}</div>
          </div>
        </div>
      </td>

      <td className="py-4">
        <div className="flex items-center gap-1.5">
          <StatusPulse status={monitor.status} />
          <span className={`text-sm font-medium ${cfg.text}`}>{cfg.label}</span>
        </div>
      </td>

      <td className="py-4 text-sm text-ink-primary font-mono">{uptimePct(monitor)}%</td>

      <td className="py-4">
        <MiniSparkline data={monitor.sparkline} />
      </td>

      <td className="py-4 text-sm text-ink-muted font-mono">{lastResponseTime(monitor)}</td>

      <td className="py-4 text-sm text-ink-muted font-mono">
        {monitor.lastChecked || "just now"}
      </td>

      <td className="py-4 pr-1 text-right relative">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          className="text-ink-muted hover:text-ink-primary transition-colors p-1"
        >
          <MoreVertical size={16} />
        </button>
        {menuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-1 top-10 z-10 w-36 bg-surface border border-border rounded-lg shadow-xl py-1"
          >
            <button
              onClick={() => {
                onEdit(monitor);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-ink-primary hover:bg-surfaceHover transition-colors"
            >
              <Pencil size={13} />
              Edit
            </button>
            <button
              onClick={() => {
                onPause(monitor);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-ink-primary hover:bg-surfaceHover transition-colors"
            >
              {monitor.status === "PAUSED" ? <Play size={13} /> : <Pause size={13} />}
              {monitor.status === "PAUSED" ? "Resume" : "Pause"}
            </button>
            <button
              onClick={() => {
                onDelete(monitor);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-signal-down hover:bg-signal-down/10 transition-colors"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}