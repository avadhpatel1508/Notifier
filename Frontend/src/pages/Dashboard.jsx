import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Bell, Check, CircleAlert, Clock, Plus, RefreshCw } from "lucide-react";
import { Link } from "react-router";

import DashboardLayout from "../components/DashboardLayout";
import PipelineGraphic from "../components/PipelineGraphic";
import NotificationList from "../components/NotificationList";
import { getDashboardData } from "../api/dashboardApi";

const outcomes = [
  { key: "sent", label: "Sent" },
  { key: "queued", label: "Queued" },
  { key: "processing", label: "Processing" },
  { key: "failed", label: "Failed" },
  { key: "delivery_unknown", label: "Delivery uncertain" },
  { key: "scheduled", label: "Scheduled" },
  { key: "cancelled", label: "Cancelled" },
];

const filters = [
  { key: "all", label: "All" },
  { key: "active", label: "In progress" },
  { key: "finished", label: "Completed" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState(filters[0]);

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    getDashboardData(filter.key, controller.signal)
      .then(({ data: { data } }) => {
        if (!active) return;
        setStats(data.stats);
        setActivities(data.recentActivities ?? []);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; controller.abort(); };
  }, [refresh, filter.key]);

  function refreshDashboard() {
    setLoading(true);
    setError(false);
    setRefresh((current) => current + 1);
  }

  const metrics = [
    { label: "Total notifications", count: stats?.total, icon: Bell, tone: "blue", description: "Across all channels" },
    { label: "In progress", count: stats && stats.queued + stats.processing, icon: Clock, tone: "queued", description: "Queued or processing" },
    { label: "Sent", count: stats?.sent, icon: Check, tone: "sent", description: "Processed successfully" },
    { label: "Failed", count: stats?.failed, icon: CircleAlert, tone: "failed", description: "Unsuccessful deliveries" },
  ];

  const outcomeTotal = outcomes.reduce((sum, { key }) => sum + (stats?.[key] ?? 0), 0);

  return (
    <DashboardLayout>
      <section className="delivery-hero" data-enter aria-labelledby="delivery-title">
        <div className="delivery-hero-copy">
          <h1 id="delivery-title">Delivery overview</h1>
          <p>Send notifications and track what happens after they enter the queue.</p>
          <Link className="ui-button ui-button-primary" to="/notifications/create">
            <Plus size={18} aria-hidden="true" /> New notification
          </Link>
        </div>
        <PipelineGraphic />
      </section>

      {error && <p className="workspace-error" role="alert">Couldn’t refresh the dashboard. Use the refresh button to try again.</p>}

      <div className="metrics-grid" aria-label="Delivery metrics" aria-busy={loading}>
        {metrics.map(({ label, count, icon: Icon, tone, description }) => (
          <div className="metric" key={label}>
            <div className="metric-label">
              <span className="metric-icon" data-tone={tone}><Icon size={17} aria-hidden="true" /></span>
              <span>{label}</span>
            </div>
            <strong>{count?.toLocaleString() ?? "—"}</strong>
            <span className="metric-description">{description}</span>
          </div>
        ))}
      </div>

      <div className="dashboard-columns">
        <section className="ui-panel activity-panel" aria-labelledby="activity-title">
          <header className="panel-heading">
            <div>
              <h2 id="activity-title">Recent activity</h2>
              <p>Latest notifications across email and console.</p>
            </div>
            <button className="ui-button ui-icon-button" type="button" disabled={loading} onClick={refreshDashboard} aria-label="Refresh dashboard" title="Refresh dashboard">
              <RefreshCw size={17} className={loading ? "motion-safe:animate-spin" : undefined} />
            </button>
          </header>
          <div className="activity-toolbar">
            <div className="ui-filters" role="group" aria-label="Activity status">
              {filters.map((item) => (
                <button key={item.key} type="button" aria-pressed={filter.key === item.key} onClick={() => { if (item.key !== filter.key) { setLoading(true); setError(false); setFilter(item); } }}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <p className="ui-empty" role="status">Loading activity…</p>
          ) : (
            <NotificationList
              notifications={activities}
              emptyMessage={error && !stats ? "Activity is unavailable." : filter.key === "all" ? "No notifications yet." : "No notifications match this filter."}
              emptyAction={!error && filter.key === "all" ? <Link to="/notifications/create">Create a notification <ArrowRight size={15} aria-hidden="true" /></Link> : null}
            />
          )}
          <footer className="panel-footer">
            <Link className="ui-text-link" to="/notifications">View all notifications <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </footer>
        </section>

        <section className="ui-panel outcome-panel" aria-labelledby="outcome-title">
          <header className="panel-heading">
            <div>
              <h2 id="outcome-title">Delivery breakdown</h2>
              <p>Share of all notifications sent successfully.</p>
            </div>
          </header>
          <div className="outcome-body" aria-busy={loading}>
            <strong>{stats?.total ? `${stats.successRate}%` : "—"}</strong>
            <div className="outcome-meter" aria-hidden="true">
              {outcomeTotal > 0 && outcomes.map(({ key }) => (
                <span key={key} data-tone={key} style={{ flexGrow: stats[key] ?? 0 }} />
              ))}
            </div>
            <dl>
              {outcomes.map(({ key, label }) => (
                <div key={key}>
                  <dt><span className="outcome-dot" data-tone={key} />{label}</dt>
                  <dd>{stats?.[key]?.toLocaleString() ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
