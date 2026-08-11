import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Sparkles } from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

function formatDuration(seconds) {
    if (seconds === null || seconds === undefined) return "Ongoing";
    if (seconds < 60) return `${seconds}s`;
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m`;
}

function formatDate(dateStr) {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function Incidents() {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchIncidents = async () => {
            try {
                const { data } = await api.get("/incidents");
                setIncidents(data);
            } catch (err) {
                setError("Could not load incidents. Is the backend running?");
            } finally {
                setLoading(false);
            }
        };
        fetchIncidents();
    }, []);

    const openCount = incidents.filter((i) => i.status === "OPEN").length;
    const resolvedCount = incidents.filter((i) => i.status === "RESOLVED").length;

    return (
        <div className="min-h-screen flex">
            <Sidebar />

            <main className="flex-1 px-8 py-8 max-w-[1100px]">
                <div className="mb-6">
                    <h1 className="font-display font-semibold text-3xl text-ink-primary">Incidents</h1>
                    <p className="text-sm text-ink-muted mt-1">
                        Timeline of downtime across all your monitors.
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6 max-w-xl">
                    <div className="bg-surface border border-border rounded-xl p-4">
                        <div className="font-display font-semibold text-2xl text-ink-primary">{incidents.length}</div>
                        <div className="text-xs text-ink-muted mt-1">Total incidents</div>
                    </div>
                    <div className="bg-surface border border-signal-down/20 rounded-xl p-4">
                        <div className="font-display font-semibold text-2xl text-signal-down">{openCount}</div>
                        <div className="text-xs text-ink-muted mt-1">Currently open</div>
                    </div>
                    <div className="bg-surface border border-signal-up/20 rounded-xl p-4">
                        <div className="font-display font-semibold text-2xl text-signal-up">{resolvedCount}</div>
                        <div className="text-xs text-ink-muted mt-1">Resolved</div>
                    </div>
                </div>

                <div className="bg-surface border border-border rounded-xl p-5">
                    {loading && <p className="text-ink-muted text-sm font-mono">Loading incidents...</p>}
                    {error && <p className="text-signal-down text-sm">{error}</p>}

                    {!loading && !error && incidents.length === 0 && (
                        <div className="text-center py-16">
                            <div className="w-12 h-12 rounded-full bg-base border border-border flex items-center justify-center mx-auto mb-3">
                                <CheckCircle2 size={18} className="text-signal-up" />
                            </div>
                            <p className="text-ink-muted text-sm">
                                No incidents recorded yet — your monitors have been steady.
                            </p>
                        </div>
                    )}

                    {!loading && !error && incidents.length > 0 && (
                        <div className="space-y-3">
                            {incidents.map((incident) => {
                                const isOpen = incident.status === "OPEN";
                                return (
                                    <div
                                        key={incident._id}
                                        className={`p-4 rounded-lg border ${isOpen ? "border-signal-down/30 bg-signal-down/5" : "border-border"
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isOpen ? "bg-signal-down/15 text-signal-down" : "bg-signal-up/15 text-signal-up"
                                                    }`}
                                            >
                                                {isOpen ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-3 flex-wrap">
                                                    <h3 className="text-sm font-medium text-ink-primary">{incident.monitorName}</h3>
                                                    <span
                                                        className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${isOpen ? "bg-signal-down/15 text-signal-down" : "bg-signal-up/15 text-signal-up"
                                                            }`}
                                                    >
                                                        {isOpen ? "Ongoing" : "Resolved"}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-ink-muted font-mono truncate mt-0.5">{incident.monitorUrl}</p>
                                                <p className="text-xs text-ink-muted mt-1.5">{incident.cause}</p>

                                                <div className="flex items-center gap-4 mt-2 text-xs text-ink-muted">
                                                    <span className="flex items-center gap-1">
                                                        <Clock size={11} />
                                                        Started {formatDate(incident.startedAt)}
                                                    </span>
                                                    <span>
                                                        Duration: <span className="text-ink-primary">{formatDuration(incident.duration)}</span>
                                                    </span>
                                                </div>

                                                {incident.aiSummary && (
                                                    <div className="mt-3 flex items-start gap-2 bg-base border border-border rounded-lg px-3 py-2.5">
                                                        <Sparkles size={13} className="text-brand shrink-0 mt-0.5" />
                                                        <p className="text-xs text-ink-muted leading-relaxed">{incident.aiSummary}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}