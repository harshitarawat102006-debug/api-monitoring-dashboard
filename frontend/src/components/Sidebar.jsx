import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
    Zap,
    LayoutDashboard,
    Activity,
    AlertTriangle,
    Globe,
    Bell,
    Users,
    Settings,
    Crown,
    ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const NAV_ITEMS = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/monitors", label: "Monitors", icon: Activity },
    { path: "/incidents", label: "Incidents", icon: AlertTriangle },
    { path: "/status-pages", label: "Status Pages", icon: Globe },
    { path: "/alerts", label: "Alerts", icon: Bell },
    { path: "/team", label: "Team", icon: Users },
    { path: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
    const { user, logout, updateUser } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [upgrading, setUpgrading] = useState(false);
    const [upgradeError, setUpgradeError] = useState("");

    const initials = user?.name
        ? user.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
        : "U";

    const isPro = user?.plan === "pro";

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const handleUpgrade = async () => {
        setUpgradeError("");

        if (!window.Razorpay) {
            setUpgradeError("Payment widget is still loading — try again in a moment.");
            return;
        }

        setUpgrading(true);
        try {
            const { data } = await api.post("/billing/order");

            const options = {
                key: data.keyId,
                amount: data.amount,
                currency: data.currency,
                name: "Wakeful",
                description: "Wakeful Pro — monthly subscription (test mode)",
                order_id: data.orderId,
                prefill: {
                    name: user?.name,
                    email: user?.email,
                },
                theme: { color: "#E11D2E" },
                handler: async (response) => {
                    try {
                        const verifyRes = await api.post("/billing/verify", {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        if (verifyRes.data.plan === "pro") {
                            updateUser({ plan: "pro" });
                        }
                    } catch (err) {
                        setUpgradeError("Payment succeeded but verification failed. Please contact support.");
                    } finally {
                        setUpgrading(false);
                    }
                },
                modal: {
                    ondismiss: () => setUpgrading(false),
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            setUpgradeError(err.response?.data?.message || "Could not start checkout.");
            setUpgrading(false);
        }
    };

    return (
        <aside className="w-60 shrink-0 h-screen sticky top-0 border-r border-border bg-surface/30 flex flex-col">
            <div className="flex items-center gap-2.5 px-5 pt-6 pb-6">
                <div className="w-9 h-9 rounded-lg bg-brand/15 flex items-center justify-center shrink-0">
                    <Zap size={18} className="text-brand fill-brand" strokeWidth={2} />
                </div>
                <div className="leading-tight">
                    <div className="font-display font-semibold text-lg text-ink-primary tracking-tight">
                        Wakeful
                    </div>
                    <div className="text-[10px] font-mono font-semibold text-brand tracking-widest uppercase">
                        API Monitoring
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-3 space-y-1">
                {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
                    const isActive = location.pathname === path;
                    return (
                        <Link
                            key={path}
                            to={path}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive
                                    ? "bg-brand/12 text-ink-primary font-medium ring-1 ring-brand/30"
                                    : "text-ink-muted hover:text-ink-primary hover:bg-surfaceHover"
                                }`}
                        >
                            <Icon size={17} className={isActive ? "text-brand" : "text-ink-muted"} strokeWidth={2} />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {isPro ? (
                <div className="mx-3 mb-4 rounded-xl border border-signal-up/25 bg-gradient-to-b from-signal-up/10 to-transparent p-4">
                    <div className="flex items-center gap-2">
                        <Crown size={16} className="text-signal-up" />
                        <span className="text-sm font-display font-semibold text-ink-primary">Wakeful Pro</span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed mt-1.5">
                        You're on the Pro plan. Thanks for the support!
                    </p>
                </div>
            ) : (
                <div className="mx-3 mb-4 rounded-xl border border-brand/25 bg-gradient-to-b from-brand/10 to-transparent p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Crown size={16} className="text-brand" />
                        <span className="text-sm font-display font-semibold text-ink-primary">Upgrade Plan</span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed mb-3">
                        Unlock advanced features and boost monitoring.
                    </p>
                    <button
                        type="button"
                        onClick={handleUpgrade}
                        disabled={upgrading}
                        className="w-full py-2 rounded-md bg-brand text-white text-sm font-medium hover:bg-brand-hover transition-colors disabled:opacity-50"
                    >
                        {upgrading ? "Opening checkout..." : "Upgrade Now"}
                    </button>
                    {upgradeError && <p className="text-[11px] text-signal-down mt-2">{upgradeError}</p>}
                </div>
            )}

            {user && (
                <div className="border-t border-border p-3">
                    <button
                        type="button"
                        onClick={() => setMenuOpen((v) => !v)}
                        className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-surfaceHover transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-brand/20 text-brand text-xs font-mono font-semibold flex items-center justify-center shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                            <div className="text-sm text-ink-primary truncate">{user.name}</div>
                            <div className="text-xs text-ink-muted truncate font-mono">{user.email}</div>
                        </div>
                        <ChevronDown size={14} className="text-ink-muted shrink-0" />
                    </button>

                    {menuOpen && (
                        <button
                            onClick={handleLogout}
                            className="w-full mt-1 text-left px-2 py-2 rounded-lg text-xs text-signal-down hover:bg-signal-down/10 transition-colors"
                        >
                            Log out
                        </button>
                    )}
                </div>
            )}
        </aside>
    );
}