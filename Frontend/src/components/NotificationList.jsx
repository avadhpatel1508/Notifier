import { useState } from "react";
import { ChevronDown, ChevronUp, Mail, Terminal } from "lucide-react";

const statusStyles = {
  sent: "bg-emerald-100 text-emerald-700",
  failed: "bg-rose-100 text-rose-700",
  queued: "bg-amber-100 text-amber-700",
  processing: "bg-sky-100 text-sky-700",
};

function NotificationItem({ notification }) {
  const [expanded, setExpanded] = useState(false);
  const ChannelIcon = notification.channel === "email" ? Mail : Terminal;

  return (
    <article className="border-b border-gray-100 py-5 last:border-0">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 gap-3">
          <div className="rounded-lg bg-gray-100 p-2 text-gray-500"><ChannelIcon size={18} /></div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900">{notification.title}</h3>
            <p className="mt-1 truncate text-sm text-gray-500">To {notification.recipient}</p>
            <p className="mt-1 text-xs text-gray-400">{new Date(notification.createdAt).toLocaleString()}</p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[notification.status] || "bg-gray-100 text-gray-600"}`}>
          {notification.status}
        </span>
      </div>
      <button type="button" onClick={() => setExpanded((current) => !current)} className="mt-3 flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800">
        {expanded ? "Hide content" : "Open whole content"}
        {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {expanded && <div className="mt-3 rounded-lg bg-gray-50 p-4 text-sm leading-6 text-gray-700">{notification.message}</div>}
    </article>
  );
}

export default function NotificationList({ notifications, emptyMessage }) {
  if (notifications.length === 0) return <p className="py-5 text-sm text-gray-500">{emptyMessage}</p>;
  return <div>{notifications.map((notification) => <NotificationItem key={notification._id} notification={notification} />)}</div>;
}