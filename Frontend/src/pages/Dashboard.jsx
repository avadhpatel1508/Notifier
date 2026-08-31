import { useEffect, useState } from "react";
import { 
  Send, 
  CheckCircle2, 
  Clock, 
  AlertOctagon, 
  RefreshCw, 
  BarChart3, 
  Sparkles, 
  ShieldCheck,
  Zap,
  Activity
} from "lucide-react";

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
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("all");

  const fetchDashboard = async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      const [{ data }, notificationsResponse] = await Promise.all([
        getDashboardData(),
        getNotifications(),
      ]);

      if (data?.data?.stats) {
        setStats(data.data.stats);
      }
      setActivities(notificationsResponse.data.notifications || data.data.recentActivities || []);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Calculate success rate dynamically if not provided
  const calculatedSuccessRate = stats.total > 0
    ? Math.round((stats.sent / stats.total) * 100)
    : 100;

  const processedList = activities.filter((item) => ["sent", "failed"].includes(item.status));
  const pendingList = activities.filter((item) => ["queued", "processing"].includes(item.status));

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-8 animate-pulse">
          <div className="h-16 w-1/3 rounded-2xl glass-panel" />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 rounded-2xl glass-panel" />
            ))}
          </div>
          <div className="h-96 rounded-2xl glass-panel" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              Notification Engine
            </h1>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live Queue
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Real-time BullMQ & Redis worker monitoring with instant retry fallbacks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl glass-panel-interactive px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white border border-white/10"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin text-indigo-400" : ""} />
            <span>{refreshing ? "Syncing..." : "Sync Engine"}</span>
          </button>
        </div>
      </div>

      {/* 3D FLASH CARDS GRID */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4 mb-8">
        <StatCard
          title="Total Volume"
          value={stats.total}
          total={stats.total}
          color="indigo"
          icon={Send}
          subtitle="All notifications"
          details="Total lifecycle notifications processed through the Redis BullMQ pipeline since engine startup."
        />

        <StatCard
          title="Queued / Processing"
          value={(stats.queued || 0) + (stats.processing || 0)}
          total={stats.total}
          color="amber"
          icon={Clock}
          subtitle="Awaiting worker"
          details="Active messages currently sitting in memory waiting for worker concurrency pickup."
        />

        <StatCard
          title="Sent & Delivered"
          value={stats.sent}
          total={stats.total}
          color="emerald"
          icon={CheckCircle2}
          subtitle="Successfully delivered"
          details="Notifications successfully delivered to user inboxes or emitted to console streams."
        />

        <StatCard
          title="Failed / Dead-Letter"
          value={stats.failed}
          total={stats.total}
          color="rose"
          icon={AlertOctagon}
          subtitle="Exceeded max retries"
          details="Items that failed delivery and exhausted all exponential backoff retries."
        />
      </div>

      {/* Performance & Health Ribbon */}
      <div className="mb-8 p-5 rounded-2xl glass-card border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-emerald-400 p-[1px]">
            <div className="w-full h-full bg-[#0d1322] rounded-xl flex items-center justify-center text-emerald-400">
              <ShieldCheck size={24} />
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              Queue Health Score: <span className="text-emerald-400 font-extrabold">{calculatedSuccessRate}%</span>
            </h4>
            <p className="text-xs text-slate-400">
              High throughput worker execution with automated retry mechanism.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Zap size={15} className="text-indigo-400" />
            <span>Worker: <strong className="text-white">Active</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Activity size={15} className="text-cyan-400" />
            <span>Rate: <strong className="text-white">Instant</strong></span>
          </div>
        </div>
      </div>

      {/* Activity Streams Split Layout */}
      <div className="grid gap-8 xl:grid-cols-2">
        {/* Processed Feed */}
        <section className="glass-panel rounded-2xl p-6 border border-white/10 shadow-xl flex flex-col">
          <div className="mb-5 flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
              <h2 className="text-base font-bold text-white">Processed Logs</h2>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              {processedList.length} items
            </span>
          </div>

          <div className="flex-1">
            <NotificationList
              notifications={processedList}
              emptyMessage="No processed notifications recorded yet."
            />
          </div>
        </section>

        {/* Pending Feed */}
        <section className="glass-panel rounded-2xl p-6 border border-white/10 shadow-xl flex flex-col">
          <div className="mb-5 flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50 animate-pulse" />
              <h2 className="text-base font-bold text-white">Pending Queue</h2>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
              {pendingList.length} in queue
            </span>
          </div>

          <div className="flex-1">
            <NotificationList
              notifications={pendingList}
              emptyMessage="Queue is clean. No pending notifications."
            />
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}