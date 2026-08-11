import { useEffect, useState } from "react";
import { X, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import api from "../services/api";

const uptimeTone = (value) => {
  if (value === null || value === undefined) return "text-ink-muted";
  if (value >= 99) return "text-signal-up";
  if (value >= 95) return "text-signal-warn";
  return "text-signal-down";
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-lg px-3 py-2 text-xs font-mono">
      <div className="text-ink-muted mb-1">{new Date(label).toLocaleTimeString()}</div>
      <div className={point.success ? "text-signal-up" : "text-signal-down"}>
        {point.responseTime}ms {point.success ? "· success" : "· failed"}
      </div>
    </div>
  );
};

export default function MonitorDetailModal({ monitor, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get(`/monitors/${monitor._id}/checks`);
        setData(data);
      } catch (err) {
        setError("Could not load monitor history.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [monitor._id]);

  const chartData = (data?.checks || []).map((c) => ({
    timestamp: c.timestamp,
    responseTime: c.responseTime,
    success: c.success,
  }));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-30 px-4">
      <div className="bg-surface border border-border rounded-xl w-full max-w-2xl max-h-[85vh] overflow-y-auto animate-fadeInUp thin-scroll">
        <div className="flex items-start justify-between p-6 pb-0">
          <div>
            <h2 className="font-display font-semibold text-lg">{monitor.name}</h2>
            <a
              href={monitor.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-ink-muted font-mono hover:text-brand transition-colors"
            >
              {monitor.url}
            </a>
          </div>
          <button onClick={onClose} className="text-ink-muted hover:text-ink-primary transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {loading && <p className="text-ink-muted text-sm font-mono">Loading history...</p>}
          {error && <p className="text-signal-down text-sm">{error}</p>}

          {data && (
            <>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                  { label: "24 hours", value: data.uptime.day },
                  { label: "7 days", value: data.uptime.week },
                  { label: "30 days", value: data.uptime.month },
                ].map((item) => (
                  <div key={item.label} className="bg-base border border-border rounded-lg px-4 py-3 text-center">
                    <div className={`font-display font-semibold text-xl ${uptimeTone(item.value)}`}>
                      {item.value !== null ? `${item.value}%` : "—"}
                    </div>
                    <div className="text-xs text-ink-muted mt-1">{item.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-sm text-ink-muted mb-3">
                <TrendingUp size={14} />
                Response time (last {chartData.length} checks)
              </div>

              {chartData.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-border rounded-lg text-ink-muted text-sm">
                  No checks recorded yet — data will appear after the first scheduled check.
                </div>
              ) : (
                <div className="h-56 -ml-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2B2521" vertical={false} />
                      <XAxis
                        dataKey="timestamp"
                        tickFormatter={(t) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        stroke="#A39A8F"
                        fontSize={11}
                        tickLine={false}
                      />
                      <YAxis stroke="#A39A8F" fontSize={11} tickLine={false} unit="ms" width={50} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="responseTime"
                        stroke="#E11D2E"
                        strokeWidth={2}
                        dot={{ r: 2, fill: "#E11D2E" }}
                        activeDot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}