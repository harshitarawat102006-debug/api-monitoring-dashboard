import { useState } from "react";
import { X } from "lucide-react";

export default function AddMonitorForm({ onAdd, onClose, editMonitor = null }) {
  const isEdit = !!editMonitor;
  const [name, setName] = useState(editMonitor?.name || "");
  const [url, setUrl] = useState(editMonitor?.url || "");
  const [frequency, setFrequency] = useState(editMonitor?.frequency || 5);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !url.trim()) {
      setError("Name and URL are required.");
      return;
    }
    if (!/^https?:\/\/.+/.test(url.trim())) {
      setError("URL must start with http:// or https://");
      return;
    }

    setSubmitting(true);
    try {
      await onAdd({ name: name.trim(), url: url.trim(), frequency: Number(frequency) });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save monitor. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20 px-4">
      <div className="bg-surface border border-border rounded-xl p-6 w-full max-w-md animate-fadeInUp">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg">
            {isEdit ? "Edit monitor" : "Add a monitor"}
          </h2>
          <button onClick={onClose} className="text-ink-muted hover:text-ink-primary transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-ink-muted mb-1.5">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My API"
              className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm outline-none focus:border-brand transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-ink-muted mb-1.5">URL</label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/health"
              className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm font-mono outline-none focus:border-brand transition-colors"
            />
            <p className="text-[11px] text-ink-faint mt-1">
              Tip: use https://httpbin.org/status/200 (up) or https://this-does-not-exist-xyz.test (down) to test.
            </p>
          </div>

          <div>
            <label className="block text-xs font-mono text-ink-muted mb-1.5">Check every (minutes)</label>
            <input
              type="number"
              min="1"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm font-mono outline-none focus:border-brand transition-colors"
            />
          </div>

          {error && <p className="text-sm text-signal-down">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-md border border-border text-ink-muted hover:text-ink-primary transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2 rounded-md bg-brand text-white font-medium hover:bg-brand-hover transition-colors text-sm disabled:opacity-50"
            >
              {submitting ? "Saving..." : isEdit ? "Save changes" : "Add monitor"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

