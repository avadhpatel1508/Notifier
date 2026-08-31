import { useEffect, useState } from "react";
import { Search, Filter, RefreshCw, Bell, Sparkles } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import NotificationList from "../components/NotificationList";
import { getNotifications } from "../api/notificationApi";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const { data } = await getNotifications();
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filteredNotifications = notifications.filter((item) => {
    const matchesSearch =
      (item.title && item.title.toLowerCase().includes(search.toLowerCase())) ||
      (item.recipient && item.recipient.toLowerCase().includes(search.toLowerCase())) ||
      (item.message && item.message.toLowerCase().includes(search.toLowerCase()));

    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesChannel = channelFilter === "all" || item.channel === channelFilter;

    return matchesSearch && matchesStatus && matchesChannel;
  });

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              Notification Archive
            </h1>
            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              <Bell size={12} className="text-indigo-400" />
              {notifications.length} Total
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Inspect all dispatched records, delivery timestamps, and payload histories.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchNotifications}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl glass-panel-interactive px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-white border border-white/10"
        >
          <RefreshCw size={14} className={loading ? "animate-spin text-indigo-400" : ""} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 glass-panel rounded-2xl p-4 border border-white/10 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, recipient or content..."
              className="w-full rounded-xl glass-input pl-10 pr-4 py-2 text-xs md:text-sm text-white placeholder-slate-500 border-white/10 hover:border-white/20 focus:border-indigo-400"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 items-center w-full md:w-auto">
            <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
              <Filter size={13} /> Filter:
            </span>

            {["all", "sent", "queued", "processing", "failed"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`text-xs capitalize font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 cursor-pointer ${
                  statusFilter === status
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                    : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List Section */}
      <section className="glass-panel rounded-2xl p-6 border border-white/10 shadow-2xl">
        <div className="mb-4 flex items-center justify-between pb-3 border-b border-white/10">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Records Feed ({filteredNotifications.length})
          </h2>
          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-xs text-indigo-400 hover:underline"
            >
              Clear Search
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse py-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-xl glass-panel" />
            ))}
          </div>
        ) : (
          <NotificationList
            notifications={filteredNotifications}
            emptyMessage={
              search || statusFilter !== "all"
                ? "No notifications matching your search filter."
                : "No notifications logged yet."
            }
          />
        )}
      </section>
    </DashboardLayout>
  );
}