const statusColor = {
  UP: "#4ADE80",
  DOWN: "#F87171",
  PAUSED: "#78716C",
  PENDING: "#FBBF24",
};

export default function StatusPulse({ status = "PENDING" }) {
  const color = statusColor[status] || statusColor.PENDING;
  const isLive = status === "UP";

  return (
    <span
      className="inline-block w-2 h-2 rounded-full shrink-0"
      style={{ backgroundColor: color, boxShadow: isLive ? `0 0 6px ${color}` : "none" }}
    />
  );
}