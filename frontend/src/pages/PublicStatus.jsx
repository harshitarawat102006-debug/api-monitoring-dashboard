import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Zap, CheckCircle2, XCircle } from "lucide-react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function PublicStatus() {
    const { publicId } = useParams();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get(`${API_URL}/status/${publicId}`);
                setData(res.data);
            } catch (err) {
                setError("This status page doesn't exist or is private.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [publicId]);

    const statusLabel = data
        ? data.status === "UP"
            ? "Operational"
            : data.status === "DOWN"
                ? "Down"
                : data.status
        : "";
    const title = data ? `${data.name} — Status: ${statusLabel}` : "Status — Wakeful";
    const description = data
        ? `Live status for ${data.name}, monitored by Wakeful. Current status: ${statusLabel}.`
        : "Real-time uptime monitoring status page.";

    return (
        <>
            <Helmet>
                <title>{title}</title>
                <meta name="description" content={description} />
                <meta property="og:title" content={title} />
                <meta property="og:description" content={description} />
                <meta property="og:type" content="website" />
                <meta name="twitter:card" content="summary" />
                <meta name="twitter:title" content={title} />
                <meta name="twitter:description" content={description} />
            </Helmet>

            <div className="min-h-screen bg-base text-ink-primary font-body flex items-center justify-center px-4">
                <div className="w-full max-w-lg">
                    <div className="flex items-center gap-2.5 justify-center mb-8">
                        <div className="w-9 h-9 rounded-lg bg-brand/15 flex items-center justify-center">
                            <Zap size={18} className="text-brand fill-brand" />
                        </div>
                        <span className="font-display font-semibold text-xl">Wakeful Status</span>
                    </div>

                    {loading && <p className="text-center text-ink-muted text-sm font-mono">Loading...</p>}
                    {error && <p className="text-center text-signal-down text-sm">{error}</p>}

                    {data && (
                        <div className="bg-surface border border-border rounded-xl p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h1 className="font-display font-semibold text-xl">{data.name}</h1>
                                <span
                                    className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full ${data.status === "UP"
                                            ? "bg-signal-up/15 text-signal-up"
                                            : data.status === "DOWN"
                                                ? "bg-signal-down/15 text-signal-down"
                                                : "bg-signal-idle/15 text-ink-muted"
                                        }`}
                                >
                                    {data.status === "UP" ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                    {statusLabel}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <div className="bg-base border border-border rounded-lg px-4 py-3 text-center">
                                    <div className="font-display font-semibold text-xl text-ink-primary">
                                        {data.uptimeDay !== null ? `${data.uptimeDay}%` : "—"}
                                    </div>
                                    <div className="text-xs text-ink-muted mt-1">24 hours</div>
                                </div>
                                <div className="bg-base border border-border rounded-lg px-4 py-3 text-center">
                                    <div className="font-display font-semibold text-xl text-ink-primary">
                                        {data.uptimeWeek !== null ? `${data.uptimeWeek}%` : "—"}
                                    </div>
                                    <div className="text-xs text-ink-muted mt-1">7 days</div>
                                </div>
                            </div>

                            {data.recentChecks?.length > 0 && (
                                <div className="flex items-end gap-[3px] h-10">
                                    {data.recentChecks.map((c, i) => (
                                        <div
                                            key={i}
                                            className={`flex-1 rounded-sm ${c.success ? "bg-signal-up" : "bg-signal-down"}`}
                                            style={{ height: c.success ? "100%" : "40%" }}
                                            title={new Date(c.timestamp).toLocaleString()}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <p className="text-center text-xs text-ink-faint mt-6">Powered by Wakeful</p>
                </div>
            </div>
        </>
    );
}