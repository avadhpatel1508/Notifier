import { useState } from "react";
import { Bell, ChevronDown, Copy, Mail, Terminal } from "lucide-react";
import toast from "react-hot-toast";

const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const scheduleFormat = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

function NotificationRow({ notification, onCancel }) {
  const [cancelling, setCancelling] = useState(false);
  const { channel, status, title, recipient, createdAt, scheduledFor, message, attempts, retryCount, _id } = notification;
  const ChannelIcon = channel === "email" ? Mail : Terminal;
  const dateValue = status === "scheduled" ? scheduledFor : createdAt;
  const date = dateValue && new Date(dateValue);
  const formattedDate = date && Number.isFinite(date.getTime()) ? dateFormat.format(date) : null;

  async function cancelSchedule() {
    if (!window.confirm("Cancel this scheduled notification?")) return;
    setCancelling(true);
    try {
      await onCancel(_id);
    } finally {
      setCancelling(false);
    }
  }

  async function copyRecipient() {
    try {
      await navigator.clipboard.writeText(recipient);
      toast.success("Recipient copied");
    } catch {
      toast.error("Couldn’t copy the recipient");
    }
  }

  return (
    <li>
      <details className="notification-row">
        <summary>
          <span className="notification-channel" data-channel={channel} title={channel}>
            <ChannelIcon size={17} aria-hidden="true" />
          </span>
          <span className="notification-description">
            <strong>{title || "Untitled notification"}</strong>
            <span>{recipient}</span>
          </span>
          {formattedDate && <time dateTime={date.toISOString()}>{formattedDate}</time>}
          <span className="notification-status" data-tone={status}>{status === "delivery_unknown" ? "Delivery uncertain" : status || "Unknown"}</span>
          <ChevronDown size={15} className="notification-chevron" aria-hidden="true" />
        </summary>
        <div className="notification-payload">
          <p>{message || "No message content."}</p>
          {status === "delivery_unknown" && <p>Delivery couldn’t be confirmed. Check with the recipient before sending it again.</p>}
          {scheduledFor && <p>Scheduled for <time dateTime={scheduledFor}>{scheduleFormat.format(new Date(scheduledFor))}</time></p>}
          <div className="notification-metadata">
            {formattedDate && status !== "scheduled" && <time className="notification-payload-date" dateTime={date.toISOString()}>{formattedDate}</time>}
            {channel && <span className="capitalize">{channel}</span>}
            {attempts > 0 && <span>Attempts: {attempts}</span>}
            {attempts == null && retryCount > 0 && <span>Retries: {retryCount}</span>}
            {_id && <code>{_id}</code>}
            {status === "scheduled" && onCancel && (
              <button type="button" className="ui-button" onClick={cancelSchedule} disabled={cancelling}>
                {cancelling ? "Cancelling…" : "Cancel scheduled delivery"}
              </button>
            )}
            {recipient && (
              <button type="button" className="ui-text-link" onClick={copyRecipient}>
                <Copy size={14} aria-hidden="true" /> Copy recipient
              </button>
            )}
          </div>
        </div>
      </details>
    </li>
  );
}

export default function NotificationList({ notifications = [], emptyMessage = "No notifications found.", emptyAction, onCancel }) {
  if (notifications.length === 0) {
    return (
      <div className="ui-empty notification-empty">
        <span className="notification-channel"><Bell size={21} aria-hidden="true" /></span>
        <p>{emptyMessage}</p>
        {emptyAction}
      </div>
    );
  }

  return (
    <ul className="notification-list" aria-label="Notification records">
      {notifications.map((notification) => (
        <NotificationRow key={notification._id} notification={notification} onCancel={onCancel} />
      ))}
    </ul>
  );
}
