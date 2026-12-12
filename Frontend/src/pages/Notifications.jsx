import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import NotificationList from "../components/NotificationList";
import { cancelScheduledNotification, getNotifications } from "../api/notificationApi";

const statuses = ["all", "scheduled", "queued", "processing", "sent", "failed", "cancelled"];

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const status = statuses.includes(params.get("status")) ? params.get("status") : "all";

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    getNotifications()
      .then(({ data }) => {
        if (active) setNotifications(data.notifications || []);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [refresh]);

  function refreshNotifications() {
    setLoading(true);
    setError(false);
    setRefresh((current) => current + 1);
  }

  async function cancelNotification(id) {
    try {
      const { data } = await cancelScheduledNotification(id);
      setNotifications((current) => current.map((item) => item._id === id ? data.notification : item));
      toast.success("Scheduled notification cancelled");
    } catch (err) {
      const currentNotification = err.response?.data?.notification;
      if (currentNotification) {
        setNotifications((current) => current.map((item) => item._id === id ? currentNotification : item));
      }
      toast.error(err.response?.data?.message || "Couldn’t cancel the scheduled notification.");
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = notifications.filter((item) => {
    const matchesSearch = !query || [item.title, item.recipient, item.message]
      .some((field) => field?.toLowerCase().includes(query));
    return matchesSearch && (status === "all" || item.status === status);
  });
  if (status === "scheduled") {
    filtered.sort((first, second) => new Date(first.scheduledFor) - new Date(second.scheduledFor));
  }

  return (
    <DashboardLayout>
      <header className="workspace-page-heading" data-enter>
        <div>
          <h1>Notifications</h1>
          <p>Search delivery records and inspect individual messages.</p>
        </div>
        <Link className="ui-button ui-button-primary" to="/notifications/create">
          <Plus size={18} aria-hidden="true" /> New notification
        </Link>
      </header>

      <section className="ui-panel" aria-labelledby="records-title">
        <header className="panel-heading">
          <div>
            <h2 id="records-title">Delivery records</h2>
            <p>{filtered.length.toLocaleString()} {filtered.length === 1 ? "notification" : "notifications"}</p>
          </div>
          <button className="ui-button ui-icon-button" type="button" disabled={loading} onClick={refreshNotifications} aria-label="Refresh notifications" title="Refresh notifications">
            <RefreshCw size={17} className={loading ? "motion-safe:animate-spin" : undefined} />
          </button>
        </header>
        <div className="activity-toolbar records-toolbar">
          <label className="records-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notifications" aria-label="Search notifications" />
          </label>
          <div className="ui-filters" role="group" aria-label="Delivery status">
            {statuses.map((item) => (
              <button key={item} type="button" aria-pressed={status === item} onClick={() => setParams(item === "all" ? {} : { status: item }, { replace: true })} className="capitalize">{item}</button>
            ))}
          </div>
        </div>
        {error && <p className="workspace-error records-error" role="alert">Couldn’t refresh notifications. Use the refresh button to try again.</p>}
        {loading && notifications.length === 0 ? (
          <p className="ui-empty" role="status">Loading notifications…</p>
        ) : (
          <NotificationList
            notifications={filtered}
            onCancel={cancelNotification}
            emptyMessage={error && notifications.length === 0 ? "Records are unavailable." : query || status !== "all" ? "No notifications match your filters." : "No notifications yet."}
          />
        )}
      </section>
    </DashboardLayout>
  );
}
