import { Bell, ChevronDown, Copy, Mail, Terminal } from "lucide-react";
import toast from "react-hot-toast";

const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function NotificationRow({ notification }) {
  const { channel, status, title, recipient, createdAt, message, attempts, retryCount, _id } = notification;
  const ChannelIcon = channel === "email" ? Mail : Terminal;
  const date = createdAt && new Date(createdAt);
  const formattedDate = date && Number.isFinite(date.getTime()) ? dateFormat.format(date) : null;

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
          <span className="notification-status" data-tone={status}>{status || "Unknown"}</span>
          <ChevronDown size={15} className="notification-chevron" aria-hidden="true" />
        </summary>
        <div className="notification-payload">
          <p>{message || "No message content."}</p>
          <div className="notification-metadata">
            {formattedDate && <time className="notification-payload-date" dateTime={date.toISOString()}>{formattedDate}</time>}
            {channel && <span className="capitalize">{channel}</span>}
            {attempts > 0 && <span>Attempts: {attempts}</span>}
            {attempts == null && retryCount > 0 && <span>Retries: {retryCount}</span>}
            {_id && <code>{_id}</code>}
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

export default function NotificationList({ notifications = [], emptyMessage = "No notifications found.", emptyAction }) {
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
        <NotificationRow key={notification._id} notification={notification} />
      ))}
    </ul>
  );
}
