import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-base border border-border rounded-lg px-3 py-2 text-xs font-mono">
            <div className="text-ink-muted mb-1">{label}</div>
            <div className="text-signal-down">{payload[0].value} ms</div>
        </div>
    );
};

export default function ResponseTimeChart({ data }) {
    return (
        <div className="bg-surface border border-brand/20 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-ink-primary">Response Time (Avg.)</h3>
                <button className="text-xs text-ink-muted border border-border rounded-md px-2.5 py-1.5 hover:border-ink-faint transition-colors">
                    Last 7 days
                </button>
            </div>

            <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2B2521" vertical={false} />
                        <XAxis dataKey="day" stroke="#A39A8F" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis
                            tickFormatter={(v) => `${v} ms`}
                            stroke="#A39A8F"
                            fontSize={11}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                            type="monotone"
                            dataKey="responseTime"
                            stroke="#F87171"
                            strokeWidth={2}
                            dot={{ r: 3, fill: "#F87171" }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}