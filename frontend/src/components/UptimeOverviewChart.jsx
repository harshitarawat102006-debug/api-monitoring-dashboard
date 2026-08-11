import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-base border border-border rounded-lg px-3 py-2 text-xs font-mono">
            <div className="text-ink-muted mb-1">{label}</div>
            {payload.map((p) => (
                <div key={p.dataKey} style={{ color: p.stroke }}>
                    {p.name}: {p.value}%
                </div>
            ))}
        </div>
    );
};

export default function UptimeOverviewChart({ data }) {
    return (
        <div className="bg-surface border border-brand/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-ink-primary">Uptime Overview</h3>
                <button className="text-xs text-ink-muted border border-border rounded-md px-2.5 py-1.5 hover:border-ink-faint transition-colors">
                    Last 7 days
                </button>
            </div>

            <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2B2521" vertical={false} />
                        <XAxis dataKey="day" stroke="#A39A8F" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis
                            domain={[96, 100]}
                            tickFormatter={(v) => `${v}%`}
                            stroke="#A39A8F"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                            type="monotone"
                            dataKey="uptime"
                            name="Uptime"
                            stroke="#4ADE80"
                            strokeWidth={2}
                            dot={{ r: 3, fill: "#4ADE80" }}
                        />
                        <Line
                            type="monotone"
                            dataKey="downtime"
                            name="Downtime"
                            stroke="#F87171"
                            strokeWidth={2}
                            dot={{ r: 3, fill: "#F87171" }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="flex items-center gap-4 mt-2 text-xs text-ink-muted">
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-signal-up" /> Uptime
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-signal-down" /> Downtime
                </span>
            </div>
        </div>
    );
}
