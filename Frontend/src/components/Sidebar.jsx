import { Bell, LayoutDashboard, PlusCircle, LogOut, Radio, Zap } from "lucide-react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const links = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Create Notification",
    icon: PlusCircle,
    path: "/notifications/create",
  },
  {
    name: "All Notifications",
    icon: Bell,
    path: "/notifications",
  },
];

export default function Sidebar() {
  const { setUser, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("notifier_token");
    setUser(null);
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <aside className="w-72 glass-panel border-r border-white/10 hidden md:flex flex-col justify-between backdrop-blur-2xl z-20">
      {/* Brand Header */}
      <div>
        <div className="h-20 flex items-center px-6 border-b border-white/10 gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30 text-white font-bold text-xl">
            <Radio className="w-5 h-5 animate-pulse" />
            <div className="absolute inset-0 rounded-xl bg-white/20 blur-sm pointer-events-none" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              Notifier
            </h1>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400/90 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Engine Online
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400/70">
            Navigation
          </div>
          {links.map(({ name, icon: Icon, path }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `group relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
                  isActive
                    ? "bg-indigo-600/25 text-white border border-indigo-500/40 shadow-lg shadow-indigo-500/10 backdrop-blur-xl"
                    : "text-slate-400 hover:text-slate-100 hover:bg-white/5 hover:border hover:border-white/10"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={19}
                    className={`transition-transform duration-300 group-hover:scale-110 ${
                      isActive ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-200"
                    }`}
                  />
                  <span>{name}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-5 rounded-full bg-indigo-400 shadow-sm shadow-indigo-400/50" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Status & Logout */}
      <div className="p-4 border-t border-white/10 space-y-3">
        {/* System Queue Pill */}
        <div className="rounded-xl p-3 bg-white/[0.03] border border-white/5 backdrop-blur-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> System Status
            </span>
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400/80 truncate">
            User: <span className="text-slate-200">{user?.name || "Connected"}</span>
          </p>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-medium text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all duration-200 cursor-pointer shadow-sm"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}