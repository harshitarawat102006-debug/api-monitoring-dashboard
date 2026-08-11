import { useEffect, useState } from "react";
import { MessageSquare, Slack, Mail, Trash2, Plus, X } from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

const TYPE_META = {
    DISCORD: { label: "Discord", icon: MessageSquare, color: "text-violet-400", bg: "bg-violet-500/15" },
    SLACK: { label: "Slack", icon: Slack, color: "text-emerald-400", bg: "bg-emerald-500/15" },
    EMAIL: { label: "Email", icon: Mail, color: "text-sky-400", bg: "bg-sky-500/15" },
};

function AddAlertForm({ monitorId, onAdded, onClose }) {
    const [type, setType] = useState("DISCORD");
    const [webhookUrl, setWebhookUrl] = useState("");
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if ((type === "DISCORD" || type === "SLACK") && !webhookUrl.trim()) {
            setError("Webhook URL is required.");
            return;
        }
        if (type === "EMAIL" && !email.trim()) {
            setError("Email is required.");
            return;
        }

        setSubmitting(true);
        try {
            const { data } = await api.post("/alerts", {
                monitorId,
                type,
                webhookUrl: type !== "EMAIL" ? webhookUrl.trim() : undefined,
                email: type === "EMAIL" ? email.trim() : undefined,
            });
            onAdded(data);
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || "Could not add alert channel.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-3 p-4 bg-base border border-border rounded-lg space-y-3">
            <div className="flex items-center gap-2">
                {["DISCORD", "SLACK", "EMAIL"].map((t) => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => setType(t)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${type === t ? "bg-brand text-white" : "bg-surface border border-border text-ink-muted"
                            }`}
                    >
                        {TYPE_META[t].label}
                    </button>
                ))}
            </div>

            {type !== "EMAIL" ? (
                <input
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder={`${TYPE_META[type].label} webhook URL`}
                    className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm font-mono outline-none focus:border-brand transition-colors"
                />
            ) : (
                <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-brand transition-colors"
                />
            )}

            {error && <p className="text-xs text-signal-down">{error}</p>}

            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-1.5 rounded-md border border-border text-ink-muted text-xs hover:text-ink-primary transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-1.5 rounded-md bg-brand text-white text-xs font-medium hover:bg-brand-hover transition-colors disabled:opacity-50"
                >
                    {submitting ? "Adding..." : "Add channel"}
                </button>
            </div>
        </form>
    );
}

export default function Alerts() {
    const [monitors, setMonitors] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [openFormFor, setOpenFormFor] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [monitorsRes, alertsRes] = await Promise.all([
                    api.get("/monitors"),
                    api.get("/alerts"),
                ]);
                setMonitors(monitorsRes.data);
                setAlerts(alertsRes.data);
            } catch (err) {
                setError("Could not load alerts. Is the backend running?");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleDelete = async (alertId) => {
        await api.delete(`/alerts/${alertId}`);
        setAlerts((prev) => prev.filter((a) => a._id !== alertId));
    };

    const alertsForMonitor = (monitorId) => alerts.filter((a) => a.monitor === monitorId);

    return (
        <div className="min-h-screen flex">
            <Sidebar />

            <main className="flex-1 px-8 py-8 max-w-[900px]">
                <div className="mb-6">
                    <h1 className="font-display font-semibold text-3xl text-ink-primary">Alerts</h1>
                    <p className="text-sm text-ink-muted mt-1">
                        Get notified on Discord, Slack, or Email the moment a monitor goes down.
                    </p>
                </div>

                {loading && <p className="text-ink-muted text-sm font-mono">Loading...</p>}
                {error && <p className="text-signal-down text-sm">{error}</p>}

                {!loading && !error && monitors.length === 0 && (
                    <div className="text-center py-16 bg-surface border border-dashed border-border rounded-xl">
                        <p className="text-ink-muted text-sm">Add a monitor first from the Dashboard, then come back here.</p>
                    </div>
                )}

                {!loading && !error && (
                    <div className="space-y-4">
                        {monitors.map((monitor) => {
                            const monitorAlerts = alertsForMonitor(monitor._id);
                            const isFormOpen = openFormFor === monitor._id;

                            return (
                                <div key={monitor._id} className="bg-surface border border-border rounded-xl p-5">
                                    <div className="flex items-center justify-between gap-3 mb-3">
                                        <div>
                                            <h3 className="font-display font-semibold text-ink-primary">{monitor.name}</h3>
                                            <p className="text-xs text-ink-muted font-mono">{monitor.url}</p>
                                        </div>
                                        <button
                                            onClick={() => setOpenFormFor(isFormOpen ? null : monitor._id)}
                                            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-brand/15 text-brand hover:bg-brand/25 transition-colors shrink-0"
                                        >
                                            {isFormOpen ? <X size={13} /> : <Plus size={13} />}
                                            {isFormOpen ? "Close" : "Add channel"}
                                        </button>
                                    </div>

                                    {monitorAlerts.length === 0 && !isFormOpen && (
                                        <p className="text-xs text-ink-faint">No alert channels configured yet.</p>
                                    )}

                                    {monitorAlerts.length > 0 && (
                                        <div className="space-y-2">
                                            {monitorAlerts.map((alert) => {
                                                const meta = TYPE_META[alert.type];
                                                const Icon = meta.icon;
                                                return (
                                                    <div
                                                        key={alert._id}
                                                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-base border border-border"
                                                    >
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <div className={`w-7 h-7 rounded-md ${meta.bg} ${meta.color} flex items-center justify-center shrink-0`}>
                                                                <Icon size={13} />
                                                            </div>
                                                            <span className="text-xs text-ink-primary font-mono truncate">
                                                                {alert.type === "EMAIL" ? alert.email : alert.webhookUrl}
                                                            </span>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDelete(alert._id)}
                                                            className="text-ink-muted hover:text-signal-down transition-colors shrink-0"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {isFormOpen && (
                                        <AddAlertForm
                                            monitorId={monitor._id}
                                            onAdded={(newAlert) => setAlerts((prev) => [...prev, newAlert])}
                                            onClose={() => setOpenFormFor(null)}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}