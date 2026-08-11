import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

export default function StatusSummaryChart({ total, operational, down, degraded }) {
    const data = [
        { name: "Operational", value: operational, color: "#4ADE80" },
        { name: "Down", value: down, color: "#F87171" },
        { name: "Degraded", value: degraded, color: "#FBBF24" },
    ].filter((d) => d.value > 0);

    const pct = (v) => (total > 0 ? Math.round((v / total) * 100) : 0);

    return (
        <div className="bg-surface border border-brand/20 rounded-xl p-5">
            <h3 className="font-display font-semibold text-ink-primary mb-4">Status Summary</h3>

            <div className="flex items-center gap-6">
                <div className="relative w-32 h-32 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={42}
                                outerRadius={62}
                                paddingAngle={2}
                                startAngle={90}
                                endAngle={-270}
                                stroke="none"
                            >
                                {data.map((d) => (
                                    <Cell key={d.name} fill={d.color} />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span className="font-display font-semibold text-2xl text-ink-primary leading-none">{total}</span>
                        <span className="text-[10px] text-ink-muted mt-1">Total</span>
                    </div>
                </div>

                <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-6">
                        <span className="flex items-center gap-2 text-ink-primary">
                            <span className="w-2.5 h-2.5 rounded-full bg-signal-up" /> Operational
                        </span>
                        <span className="text-ink-muted font-mono text-xs">
                            {operational} ({pct(operational)}%)
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-6">
                        <span className="flex items-center gap-2 text-ink-primary">
                            <span className="w-2.5 h-2.5 rounded-full bg-signal-down" /> Down
                        </span>
                        <span className="text-ink-muted font-mono text-xs">
                            {down} ({pct(down)}%)
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-6">
                        <span className="flex items-center gap-2 text-ink-primary">
                            <span className="w-2.5 h-2.5 rounded-full bg-signal-warn" /> Degraded
                        </span>
                        <span className="text-ink-muted font-mono text-xs">
                            {degraded} ({pct(degraded)}%)
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}