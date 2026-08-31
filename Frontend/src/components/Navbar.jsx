import { Bell, CircleUserRound, Sparkles, Send } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

const pageTitles = {
  "/dashboard": { title: "Dashboard Overview", subtitle: "Real-time queue & worker metrics" },
  "/notifications/create": { title: "Create Notification", subtitle: "Dispatch bulk email or console alerts" },
  "/notifications": { title: "Notification Archive", subtitle: "Inspect status and payload logs" },
  "/profile": { title: "Account Settings", subtitle: "Manage your credentials & profile" },
};

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const currentMeta = pageTitles[location.pathname] || { title: "Notifier", subtitle: "Engine Console" };

  return (
    <header className="h-20 glass-panel border-b border-white/10 px-6 md:px-8 flex items-center justify-between z-10 backdrop-blur-2xl">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-white via-slate-100 to-indigo-100 bg-clip-text text-transparent">
            {currentMeta.title}
          </h2>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-300 border border-indigo-500/20">
            <Sparkles size={11} className="text-indigo-400" /> Pro
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5 hidden md:block">
          {currentMeta.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-4">
        {/* Quick Send Action */}
        <Link
          to="/notifications/create"
          className="hidden sm:flex items-center gap-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 px-3.5 py-2 text-xs font-medium transition duration-200 backdrop-blur-lg hover:shadow-lg hover:shadow-indigo-500/20"
        >
          <Send size={14} />
          <span>Quick Dispatch</span>
        </Link>

        <div className="h-6 w-[1px] bg-white/10 hidden sm:block" />

        {/* Profile Pill */}
        <Link
          to="/profile"
          title="Open profile"
          className="flex items-center gap-3 rounded-xl p-1.5 pr-3 bg-white/[0.04] border border-white/10 transition-all duration-300 hover:bg-white/[0.08] hover:border-white/20 shadow-sm group"
        >
          <div className="relative">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:scale-105 transition-transform">
              {user?.name ? user.name.charAt(0).toUpperCase() : <CircleUserRound size={20} />}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0b0f19]" />
          </div>
          
          <div className="text-left hidden sm:block">
            <p className="text-xs font-semibold text-slate-200 group-hover:text-white leading-tight">
              {user?.name || "User"}
            </p>
            <p className="text-[11px] text-slate-400 truncate max-w-[120px] leading-tight">
              {user?.emailId || "user@notifier.io"}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}