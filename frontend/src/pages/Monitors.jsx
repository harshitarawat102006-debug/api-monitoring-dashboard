import { useEffect, useState, useRef } from "react";
import api from "../services/api";
import socket from "../services/socket";
import Sidebar from "../components/Sidebar";
import MonitorsTable from "../components/MonitorsTable";
import AddMonitorForm from "../components/AddMonitorForm";
import MonitorDetailModal from "../components/MonitorDetailModal";

export default function Monitors() {
    const [monitors, setMonitors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingMonitor, setEditingMonitor] = useState(null);
    const [selectedMonitor, setSelectedMonitor] = useState(null);
    const [recentlyUpdated, setRecentlyUpdated] = useState(new Set());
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

    useEffect(() => {
        fetchMonitors();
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

    return (
        <div className="min-h-screen flex">
            <Sidebar />

            <main className="flex-1 px-8 py-8 max-w-[1200px]">
                <div className="mb-6">
                    <h1 className="font-display font-semibold text-3xl text-ink-primary">Monitors</h1>
                    <p className="text-sm text-ink-muted mt-1">
                        All your API endpoints and websites, in one place.
                    </p>
                </div>

                {loading && <p className="text-ink-muted text-sm font-mono">Loading monitors...</p>}
                {error && <p className="text-signal-down text-sm">{error}</p>}

                {!loading && !error && (
                    <MonitorsTable
                        monitors={monitors}
                        onAdd={() => setShowAddForm(true)}
                        onPause={handlePause}
                        onDelete={handleDelete}
                        onView={setSelectedMonitor}
                        onEdit={setEditingMonitor}
                        recentlyUpdated={recentlyUpdated}
                    />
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