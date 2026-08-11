import { useMemo, useState } from "react";
import { Search, Plus, ChevronDown, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import MonitorCard from "./MonitorCard";

const PAGE_SIZE = 6;
const STATUS_FILTERS = ["All Status", "Operational", "Down", "Paused"];

export default function MonitorsTable({ monitors, onAdd, onPause, onDelete, onView, onEdit, recentlyUpdated }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return monitors.filter((m) => {
      const matchesQuery =
        !query.trim() ||
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.url.toLowerCase().includes(query.toLowerCase());

      const matchesStatus =
        statusFilter === "All Status" ||
        (statusFilter === "Operational" && m.status === "UP") ||
        (statusFilter === "Down" && m.status === "DOWN") ||
        (statusFilter === "Paused" && m.status === "PAUSED");

      return matchesQuery && matchesStatus;
    });
  }, [monitors, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(page, totalPages);
  const pageItems = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <h2 className="font-display font-semibold text-lg text-ink-primary">Monitors</h2>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search monitors..."
              className="bg-base border border-border rounded-lg pl-9 pr-3 py-2 text-sm text-ink-primary placeholder:text-ink-faint outline-none focus:border-brand transition-colors w-52"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen((v) => !v)}
              className="flex items-center gap-2 bg-base border border-border rounded-lg px-3 py-2 text-sm text-ink-primary hover:border-ink-faint transition-colors"
            >
              {statusFilter}
              <ChevronDown size={14} className="text-ink-muted" />
            </button>
            {filterOpen && (
              <div className="absolute right-0 top-11 z-10 w-40 bg-surface border border-border rounded-lg shadow-xl py-1">
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f}
                    onClick={() => {
                      setStatusFilter(f);
                      setFilterOpen(false);
                      setPage(1);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-ink-primary hover:bg-surfaceHover transition-colors"
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add Monitor
          </button>
        </div>
      </div>

      {pageItems.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <div className="w-12 h-12 rounded-full bg-base border border-border flex items-center justify-center mx-auto mb-3">
            <Inbox size={18} className="text-ink-muted" />
          </div>
          <p className="text-ink-muted text-sm">No monitors match your search.</p>
        </div>
      ) : (
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="text-left text-xs text-ink-muted border-b border-border">
                <th className="font-medium pb-3 pl-1">Monitor</th>
                <th className="font-medium pb-3">Status</th>
                <th className="font-medium pb-3">Uptime (24h)</th>
                <th className="font-medium pb-3">Response Time</th>
                <th className="font-medium pb-3"></th>
                <th className="font-medium pb-3">Last Checked</th>
                <th className="font-medium pb-3 pr-1"></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((monitor) => (
                <MonitorCard
                  key={monitor._id}
                  monitor={monitor}
                  onPause={onPause}
                  onDelete={onDelete}
                  onView={onView}
                  onEdit={onEdit}
                  justUpdated={recentlyUpdated?.has(monitor._id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex items-center justify-between mt-5 pt-1">
          <span className="text-xs text-ink-muted">
            Showing {(pageSafe - 1) * PAGE_SIZE + 1} to {Math.min(pageSafe * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} monitors
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={pageSafe === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-md border border-border flex items-center justify-center text-ink-muted hover:text-ink-primary disabled:opacity-30 disabled:hover:text-ink-muted transition-colors"
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${n === pageSafe
                    ? "bg-brand text-white"
                    : "border border-border text-ink-muted hover:text-ink-primary"
                  }`}
              >
                {n}
              </button>
            ))}
            <button
              disabled={pageSafe === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-md border border-border flex items-center justify-center text-ink-muted hover:text-ink-primary disabled:opacity-30 disabled:hover:text-ink-muted transition-colors"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
