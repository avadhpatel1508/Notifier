import { useState } from "react";
import { ChevronDown, ChevronUp, Mail, Terminal, Clock, Copy, Check, Info } from "lucide-react";
import toast from "react-hot-toast";

const statusStyles = {
  sent: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-emerald-500/10",
  failed: "bg-rose-500/15 text-rose-300 border-rose-500/30 shadow-rose-500/10",
  queued: "bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-amber-500/10",
  processing: "bg-sky-500/15 text-sky-300 border-sky-500/30 shadow-sky-500/10 animate-pulse",
};

const statusGlows = {
  sent: "bg-emerald-400",
  failed: "bg-rose-400",
  queued: "bg-amber-400",
  processing: "bg-sky-400",
};

function NotificationItem({ notification, index }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const ChannelIcon = notification.channel === "email" ? Mail : Terminal;

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(notification.recipient || "");
    setCopied(true);
    toast.success("Recipient copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedDate = notification.createdAt 
    ? new Date(notification.createdAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Just now";

  return (
    <article
      className="glass-panel-interactive rounded-xl p-4 md:p-5 mb-3 border border-white/10 hover:border-indigo-500/40 transition-all duration-300 group"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Channel Icon & Title */}
        <div className="flex min-w-0 items-start gap-3.5 flex-1">
          <div className="mt-0.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 p-2.5 text-indigo-300 shadow-md group-hover:scale-105 transition-transform shrink-0">
            <ChannelIcon size={18} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-100 text-sm md:text-base truncate group-hover:text-indigo-200 transition-colors">
                {notification.title || "Untitled Notification"}
              </h3>
              <span className="text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/5">
                {notification.channel}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
              <span className="truncate max-w-[200px] md:max-w-xs text-slate-300">
                To: {notification.recipient}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy recipient"
                className="text-slate-500 hover:text-slate-200 transition"
              >
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              </button>
            </div>

            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Clock size={11} />
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Status Pill */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize border shadow-sm ${
              statusStyles[notification.status] || "bg-white/10 text-slate-300 border-white/10"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                statusGlows[notification.status] || "bg-slate-400"
              }`}
            />
            {notification.status}
          </span>
        </div>
      </div>

      {/* Expand/Collapse Trigger */}
      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition duration-200"
        >
          {expanded ? "Hide payload" : "View payload details"}
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>

        {notification.retryCount > 0 && (
          <span className="text-[11px] text-amber-400/90 font-medium">
            Retries: {notification.retryCount}
          </span>
        )}
      </div>

      {/* Expandable Message Box */}
      {expanded && (
        <div className="mt-3 rounded-xl bg-black/40 border border-white/10 p-4 text-xs font-mono text-slate-300 leading-relaxed overflow-x-auto selection:bg-indigo-500/40">
          <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 mb-2 border-b border-white/5 font-sans">
            <span>Notification Payload</span>
            <span>ID: {notification._id || "N/A"}</span>
          </div>
          <p className="whitespace-pre-wrap font-sans text-sm text-slate-200">
            {notification.message}
          </p>
        </div>
      )}
    </article>
  );
}

export default function NotificationList({ notifications = [], emptyMessage = "No notifications found." }) {
  if (!notifications || notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 rounded-2xl glass-panel border border-white/10 text-center">
        <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-3">
          <Info size={24} />
        </div>
        <p className="text-sm font-medium text-slate-300">{emptyMessage}</p>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          Notifications dispatched via API or the creation form will appear in this feed with real-time status.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification, index) => (
        <NotificationItem
          key={notification._id || index}
          notification={notification}
          index={index}
        />
      ))}
    </div>
  );
}