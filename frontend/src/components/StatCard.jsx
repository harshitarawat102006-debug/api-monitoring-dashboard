const TONE_STYLES = {
    default: { icon: "text-brand", iconBg: "bg-brand/15", ring: "ring-brand/20", delta: "text-brand" },
    up: { icon: "text-signal-up", iconBg: "bg-signal-up/15", ring: "ring-signal-up/20", delta: "text-signal-up" },
    down: { icon: "text-signal-down", iconBg: "bg-signal-down/15", ring: "ring-signal-down/20", delta: "text-signal-down" },
    warn: { icon: "text-signal-warn", iconBg: "bg-signal-warn/15", ring: "ring-signal-warn/20", delta: "text-signal-warn" },
};

export default function StatCard({ icon: Icon, label, value, delta, tone = "default" }) {
    const t = TONE_STYLES[tone] || TONE_STYLES.default;

    return (
        <div
            className={`relative bg-surface border border-brand/20 rounded-xl p-5 flex items-center gap-4 ring-1 ${t.ring} overflow-hidden`}
        >
            <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{ background: "radial-gradient(ellipse 100% 60% at 0% 0%, rgba(225,29,46,0.10), transparent)" }}
            />
            <div className={`relative w-12 h-12 rounded-xl ${t.iconBg} flex items-center justify-center shrink-0`}>
                <Icon size={20} className={t.icon} strokeWidth={2.25} />
            </div>
            <div className="relative min-w-0">
                <div className="font-display font-semibold text-3xl text-ink-primary leading-none">{value}</div>
                <div className="text-sm text-ink-muted mt-1.5">{label}</div>
                {delta && <div className={`text-xs font-medium mt-1 ${t.delta}`}>{delta}</div>}
            </div>
        </div>
    );
}