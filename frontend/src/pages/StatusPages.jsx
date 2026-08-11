import { useEffect, useState } from "react";
import { Globe, Copy, Check, ExternalLink } from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

export default function StatusPages() {
    const [monitors, setMonitors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [copiedId, setCopiedId] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get("/monitors");
                setMonitors(data);
            } catch (err) {
                setError("Could not load monitors. Is the backend running?");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const toggle = async (monitor) => {
        const { data } = await api.put(`/monitors/${monitor._id}`, { isPublic: !monitor.isPublic });
        setMonitors((prev) => prev.map((m) => (m._id === data._id ? { ...m, ...data } : m)));
    };

    const publicUrl = (publicId) => `${window.location.origin}/status/${publicId}`;

    const copyLink = (monitor) => {
        navigator.clipboard.writeText(publicUrl(monitor.publicId));
        setCopiedId(monitor._id);
        setTimeout(() => setCopiedId(null), 1500);
    };

    return (
        <div className="min-h-screen flex">
            <Sidebar />

            <main className="flex-1 px-8 py-8 max-w-[900px]">
                <div className="mb-6">
                    <h1 className="font-display font-semibold text-3xl text-ink-primary">Status Pages</h1>
                    <p className="text-sm text-ink-muted mt-1">
                        Make a monitor's status public so anyone can check it — no login required.
                    </p>
                </div>

                {loading && <p className="text-ink-muted text-sm font-mono">Loading...</p>}
                {error && <p className="text-signal-down text-sm">{error}</p>}

                {!loading && !error && (
                    <div className="space-y-3">
                        {monitors.map((monitor) => (
                            <div
                                key={monitor._id}
                                className="bg-surface border border-border rounded-xl p-5 flex items-center justify-between gap-4"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 rounded-lg bg-brand/15 flex items-center justify-center shrink-0">
                                        <Globe size={16} className="text-brand" />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-medium text-ink-primary truncate">{monitor.name}</h3>
                                        {monitor.isPublic ? (
                                            <a
                                                href={publicUrl(monitor.publicId)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs text-brand font-mono truncate hover:underline flex items-center gap-1"
                                            >
                                                {publicUrl(monitor.publicId)}
                                                <ExternalLink size={10} />
                                            </a>
                                        ) : (
                                            <p className="text-xs text-ink-faint">Not public</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    {monitor.isPublic && (
                                        <button
                                            onClick={() => copyLink(monitor)}
                                            className="w-8 h-8 rounded-md border border-border flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors"
                                        >
                                            {copiedId === monitor._id ? <Check size={14} className="text-signal-up" /> : <Copy size={14} />}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => toggle(monitor)}
                                        className={`relative w-11 h-6 rounded-full transition-colors ${monitor.isPublic ? "bg-brand" : "bg-border"
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${monitor.isPublic ? "translate-x-5" : "translate-x-0.5"
                                                }`}
                                        />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}