import { useState } from "react";
import { Bell, AlertTriangle } from "lucide-react";

export default function NotificationBell({ downMonitors = [], onSelect }) {
    const [open, setOpen] = useState(false);

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="relative w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center hover:border-ink-faint transition-colors"
                aria-label="Notifications"
            >
                <Bell size={17} className="text-ink-primary" />
                {downMonitors.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] font-semibold flex items-center justify-center">
                        {downMonitors.length}
                    </span>
                )}
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 top-12 z-20 w-80 bg-surface border border-border rounded-xl shadow-2xl overflow-hidden">
                        <div className="px-4 py-3 border-b border-border">
                            <h3 className="text-sm font-display font-semibold text-ink-primary">Notifications</h3>
                        </div>

                        {downMonitors.length === 0 ? (
                            <div className="px-4 py-8 text-center text-sm text-ink-muted">
                                All monitors are healthy 🎉
                            </div>
                        ) : (
                            <div className="max-h-80 overflow-y-auto thin-scroll">
                                {downMonitors.map((monitor) => (
                                    <button
                                        key={monitor._id}
                                        onClick={() => {
                                            onSelect(monitor);
                                            setOpen(false);
                                        }}
                                        className="w-full flex items-start gap-3 px-4 py-3 hover:bg-surfaceHover transition-colors border-b border-border last:border-0 text-left"
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-signal-down/15 flex items-center justify-center shrink-0 mt-0.5">
                                            <AlertTriangle size={14} className="text-signal-down" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-sm text-ink-primary font-medium truncate">
                                                {monitor.name} is down
                                            </div>
                                            <div className="text-xs text-ink-muted font-mono truncate mt-0.5">{monitor.url}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}