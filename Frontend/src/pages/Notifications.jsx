import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import NotificationList from "../components/NotificationList";
import { cancelScheduledNotification, getNotifications } from "../api/notificationApi";

const statuses = [
  { value: "all", label: "All" },
  { value: "scheduled", label: "Scheduled" },
  { value: "queued", label: "Queued" },
  { value: "processing", label: "Processing" },
  { value: "sent", label: "Sent" },
  { value: "failed", label: "Failed" },
  { value: "delivery_unknown", label: "Delivery uncertain" },
  { value: "cancelled", label: "Cancelled" },
];

export default function Notifications() {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState(null);

  const requestedStatus = params.get("status");
  const status = statuses.find(({ value }) => value === requestedStatus)?.value ?? "all";
  const requestedPage = Number(params.get("page"));
  const page = Number.isSafeInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;
  const query = search.trim();
  const requestKey = JSON.stringify([status, page, query, refresh]);
  const loading = result?.key !== requestKey;
  const error = !loading && result.error;

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      getNotifications({ status, page, search: query }, controller.signal)
        .then(({ data }) => {
          if (controller.signal.aborted) return;
          setResult({ key: requestKey, notifications: data.notifications, hasMore: data.hasMore });
        })
        .catch(() => {
          if (!controller.signal.aborted) setResult({ key: requestKey, error: true });
        });
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [status, page, query, requestKey]);

  const refreshNotifications = () => setRefresh((current) => current + 1);

  function changePage(nextPage) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (nextPage === 1) next.delete("page");
      else next.set("page", String(nextPage));
      return next;
    }, { replace: true });
  }

  async function cancelNotification(id) {
    try {
      await cancelScheduledNotification(id);
      toast.success("Scheduled notification cancelled");
      refreshNotifications();
    } catch (error) {
      if (error.response?.status === 409) refreshNotifications();
      toast.error(error.response?.data?.message || "Couldn’t cancel the scheduled notification.");
    }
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
          <h2 id="records-title">Delivery records</h2>
          <button className="ui-button ui-icon-button" type="button" disabled={loading} onClick={refreshNotifications} aria-label="Refresh notifications" title="Refresh notifications">
            <RefreshCw size={17} className={loading ? "motion-safe:animate-spin" : undefined} />
          </button>
        </header>
        <div className="activity-toolbar records-toolbar">
          <label className="records-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={search}
              maxLength={100}
              onChange={(event) => { setSearch(event.target.value); if (page > 1) changePage(1); }}
              placeholder="Search notifications"
              aria-label="Search notifications"
            />
          </label>
          <div className="ui-filters" role="group" aria-label="Delivery status">
            {statuses.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={status === value} onClick={() => setParams(value === "all" ? {} : { status: value }, { replace: true })}>{label}</button>
            ))}
          </div>
        </div>
        {error && <p className="workspace-error records-error" role="alert">Couldn’t load notifications. Use the refresh button to try again.</p>}
        {loading && <p className="ui-empty" role="status">Loading notifications…</p>}
        {!loading && !error && (
          <NotificationList
            notifications={result.notifications}
            onCancel={cancelNotification}
            emptyMessage={page > 1 ? "No notifications on this page." : query || status !== "all" ? "No notifications match your filters." : "No notifications yet."}
          />
        )}
        {!loading && !error && (page > 1 || result.hasMore) && (
          <nav className="panel-footer items-center justify-between gap-2 py-3" aria-label="Notification pages">
            <button type="button" className="ui-button" onClick={() => changePage(page - 1)} disabled={page === 1}>Previous</button>
            <span className="text-sm">Page {page}</span>
            <button type="button" className="ui-button" onClick={() => changePage(page + 1)} disabled={!result.hasMore}>Next</button>
          </nav>
        )}
      </section>
    </DashboardLayout>
  );
}
