import { useEffect, useState } from "react";

import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";
import NotificationList from "../components/NotificationList";

import { getDashboardData } from "../api/dashboardApi";
import { getNotifications } from "../api/notificationApi";

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    queued: 0,
    processing: 0,
    sent: 0,
    failed: 0,
    successRate: 0,
  });

  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [{ data }, notificationsResponse] = await Promise.all([
          getDashboardData(),
          getNotifications(),
        ]);

        setStats(data.data.stats);
        setActivities(notificationsResponse.data.notifications || data.data.recentActivities || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center text-xl">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Welcome 👋
        </h1>

        <p className="mt-2 text-gray-500">
          Monitor your notification system.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Notifications"
          value={stats.total}
          color="text-indigo-600"
        />

        <StatCard
          title="Queued"
          value={stats.queued}
          color="text-yellow-500"
        />

        <StatCard
          title="Sent"
          value={stats.sent}
          color="text-green-600"
        />

        <StatCard
          title="Failed"
          value={stats.failed}
          color="text-red-500"
        />

      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold">Processed</h2>
            <span className="text-sm text-gray-500">
              {activities.filter((item) => ["sent", "failed"].includes(item.status)).length}
            </span>
          </div>
          <NotificationList
            notifications={activities.filter((item) => ["sent", "failed"].includes(item.status))}
            emptyMessage="No processed notifications yet."
          />
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-semibold">Pending</h2>
            <span className="text-sm text-gray-500">
              {activities.filter((item) => ["queued", "processing"].includes(item.status)).length}
            </span>
          </div>
          <NotificationList
            notifications={activities.filter((item) => ["queued", "processing"].includes(item.status))}
            emptyMessage="No pending notifications."
          />
        </section>
      </div>
    </DashboardLayout>
  );
}