import { useEffect, useState } from "react";
import { UserPlus, Trash2, Shield, Eye } from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";

export default function Team() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("viewer");
    const [inviteError, setInviteError] = useState("");
    const [inviting, setInviting] = useState(false);

    const load = async () => {
        try {
            const { data } = await api.get("/team");
            setMembers(data);
        } catch (err) {
            setError("Could not load team. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleInvite = async (e) => {
        e.preventDefault();
        setInviteError("");
        if (!email.trim()) {
            setInviteError("Email is required.");
            return;
        }
        setInviting(true);
        try {
            const { data } = await api.post("/team/invite", { email: email.trim(), role });
            setMembers((prev) => [...prev, data]);
            setEmail("");
        } catch (err) {
            setInviteError(err.response?.data?.message || "Could not add team member.");
        } finally {
            setInviting(false);
        }
    };

    const handleRemove = async (id) => {
        if (!confirm("Remove this team member?")) return;
        await api.delete(`/team/${id}`);
        setMembers((prev) => prev.filter((m) => m._id !== id));
    };

    return (
        <div className="min-h-screen flex">
            <Sidebar />

            <main className="flex-1 px-8 py-8 max-w-[800px]">
                <div className="mb-6">
                    <h1 className="font-display font-semibold text-3xl text-ink-primary">Team</h1>
                    <p className="text-sm text-ink-muted mt-1">
                        Invite teammates to view your monitors. They must already have a Wakeful account.
                    </p>
                </div>

                <div className="bg-surface border border-border rounded-xl p-5 mb-6">
                    <h2 className="text-sm font-display font-semibold text-ink-primary mb-3">Invite a teammate</h2>
                    <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-2">
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="teammate@example.com"
                            className="flex-1 bg-base border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-brand transition-colors"
                        />
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="bg-base border border-border rounded-md px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand transition-colors"
                        >
                            <option value="viewer">Viewer</option>
                            <option value="admin">Admin</option>
                        </select>
                        <button
                            type="submit"
                            disabled={inviting}
                            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors disabled:opacity-50"
                        >
                            <UserPlus size={15} />
                            {inviting ? "Adding..." : "Add"}
                        </button>
                    </form>
                    {inviteError && <p className="text-xs text-signal-down mt-2">{inviteError}</p>}
                </div>

                {loading && <p className="text-ink-muted text-sm font-mono">Loading...</p>}
                {error && <p className="text-signal-down text-sm">{error}</p>}

                {!loading && !error && (
                    <div className="bg-surface border border-border rounded-xl p-5">
                        <h2 className="text-sm font-display font-semibold text-ink-primary mb-3">
                            Team members ({members.length})
                        </h2>
                        {members.length === 0 ? (
                            <p className="text-xs text-ink-faint">No team members yet. Invite someone above.</p>
                        ) : (
                            <div className="space-y-2">
                                {members.map((m) => (
                                    <div
                                        key={m._id}
                                        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-base border border-border"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-8 h-8 rounded-full bg-brand/20 text-brand text-xs font-mono font-semibold flex items-center justify-center shrink-0">
                                                {m.member?.name?.charAt(0).toUpperCase() || "?"}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-sm text-ink-primary truncate">{m.member?.name}</div>
                                                <div className="text-xs text-ink-muted font-mono truncate">{m.member?.email}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 shrink-0">
                                            <span className="flex items-center gap-1 text-xs text-ink-muted">
                                                {m.role === "admin" ? <Shield size={12} /> : <Eye size={12} />}
                                                {m.role === "admin" ? "Admin" : "Viewer"}
                                            </span>
                                            <button
                                                onClick={() => handleRemove(m._id)}
                                                className="text-ink-muted hover:text-signal-down transition-colors"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}