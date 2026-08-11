import { useEffect, useMemo, useState, useRef } from "react";
import { Activity, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import api from "../services/api";
import socket from "../services/socket";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import MonitorsTable from "../components/MonitorsTable";
import AddMonitorForm from "../components/AddMonitorForm";
import MonitorDetailModal from "../components/MonitorDetailModal";
import UptimeOverviewChart from "../components/UptimeOverviewChart";
import ResponseTimeChart from "../components/ResponseTimeChart";
import StatusSummaryChart from "../components/StatusSummaryChart";

export default function Dashboard() {
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState(null);
  const [selectedMonitor, setSelectedMonitor] = useState(null);
  const [recentlyUpdated, setRecentlyUpdated] = useState(new Set());
  const [trend, setTrend] = useState([]);
  const [trendLoading, setTrendLoading] = useState(true);
  const monitorsRef = useRef(monitors);
  monitorsRef.current = monitors;

  const fetchMonitors = async () => {
    try {
      const { data } = await api.get("/monitors");
      setMonitors(data);
    } catch (err) {
      setError("Could not load monitors. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const fetchTrend = async () => {
    try {
      const { data } = await api.get("/monitors/trend?days=7");
      setTrend(data);
    } catch (err) {
      // non-critical — dashboard still works without the trend charts
    } finally {
      setTrendLoading(false);
    }
  };

  useEffect(() => {
    fetchMonitors();
    fetchTrend();
  }, []);

  useEffect(() => {
    const handleUpdate = (payload) => {
      const exists = monitorsRef.current.some((m) => m._id === payload._id);
      if (!exists) return;
      setMonitors((prev) => prev.map((m) => (m._id === payload._id ? { ...m, status: payload.status } : m)));
      setRecentlyUpdated((prev) => new Set(prev).add(payload._id));
      setTimeout(() => {
        setRecentlyUpdated((prev) => {
          const next = new Set(prev);
          next.delete(payload._id);
          return next;
        });
      }, 1200);
      fetchMonitors();
      fetchTrend();
    };
    socket.on("monitor:update", handleUpdate);
    return () => socket.off("monitor:update", handleUpdate);
  }, []);

  const handleAdd = async (monitor) => {
    const { data } = await api.post("/monitors", monitor);
    setMonitors((prev) => [{ ...data, sparkline: [] }, ...prev]);
  };

  const handleEditSave = async (updatedFields) => {
    const { data } = await api.put(`/monitors/${editingMonitor._id}`, updatedFields);
    setMonitors((prev) => prev.map((m) => (m._id === data._id ? { ...m, ...data } : m)));
  };

  const handlePause = async (monitor) => {
    const { data } = await api.patch(`/monitors/${monitor._id}/pause`);
    setMonitors((prev) => prev.map((m) => (m._id === data._id ? { ...m, ...data } : m)));
  };

  const handleDelete = async (monitor) => {
    if (!confirm(`Delete "${monitor.name}"? This cannot be undone.`)) return;
    await api.delete(`/monitors/${monitor._id}`);
    setMonitors((prev) => prev.filter((m) => m._id !== monitor._id));
  };

  const stats = useMemo(() => {
    const total = monitors.length;
    const up = monitors.filter((m) => m.status === "UP").length;
    const down = monitors.filter((m) => m.status === "DOWN").length;
    const degraded = monitors.filter((m) => m.status === "PAUSED" || m.status === "PENDING").length;
    const avgUptime =
      total > 0 ? (monitors.reduce((sum, m) => sum + (m.uptime ?? (m.status === "UP" ? 100 : 0)), 0) / total).toFixed(1) : "0.0";
    return { total, up, down, degraded, avgUptime };
  }, [monitors]);

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main className="flex-1 px-8 py-8 max-w-[1400px]">
        <Navbar
          title="Dashboard"
          subtitle="Real-time overview of your API endpoints"
          downMonitors={monitors.filter((m) => m.status === "DOWN")}
          onSelectMonitor={setSelectedMonitor}
        />

        {loading && <p className="text-ink-muted text-sm font-mono">Loading monitors...</p>}
        {error && <p className="text-signal-down text-sm">{error}</p>}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
              <StatCard icon={Activity} label="Total Monitors" value={stats.total} delta="↑ 2 this week" tone="default" />
              <StatCard
                icon={CheckCircle2}
                label="Operational"
                value={stats.up}
                delta={`${stats.total ? Math.round((stats.up / stats.total) * 100) : 0}% uptime`}
                tone="up"
              />
              <StatCard
                icon={AlertTriangle}
                label="Down"
                value={stats.down}
                delta={stats.down > 0 ? "Needs attention" : "All clear"}
                tone="down"
              />
              <StatCard icon={Clock} label="Avg Uptime" value={`${stats.avgUptime}%`} delta="↑ 1.2% this week" tone="default" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2">
                <MonitorsTable
                  monitors={monitors}
                  onAdd={() => setShowAddForm(true)}
                  onPause={handlePause}
                  onDelete={handleDelete}
                  onView={setSelectedMonitor}
                  onEdit={setEditingMonitor}
                  recentlyUpdated={recentlyUpdated}
                />
              </div>

              <div className="space-y-5">
                {trendLoading ? (
                  <div className="bg-surface border border-brand/20 rounded-xl p-5 text-sm text-ink-muted font-mono">
                    Loading chart data...
                  </div>
                ) : (
                  <>
                    <UptimeOverviewChart data={trend} />
                    <ResponseTimeChart data={trend} />
                  </>
                )}
                <StatusSummaryChart total={stats.total} operational={stats.up} down={stats.down} degraded={stats.degraded} />
              </div>
            </div>
          </>
        )}
      </main>

      {showAddForm && <AddMonitorForm onAdd={handleAdd} onClose={() => setShowAddForm(false)} />}
      {editingMonitor && (
        <AddMonitorForm
          editMonitor={editingMonitor}
          onAdd={handleEditSave}
          onClose={() => setEditingMonitor(null)}
        />
      )}
      {selectedMonitor && (
        <MonitorDetailModal monitor={selectedMonitor} onClose={() => setSelectedMonitor(null)} />
      )}
    </div>
  );
}