import { ArrowLeft, CircleUserRound, Shield, Mail, Key, Sparkles, Server, CheckCircle2 } from "lucide-react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <DashboardLayout legacy>
      <div className="mx-auto max-w-3xl">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition duration-200"
        >
          <ArrowLeft size={16} /> Back to dashboard overview
        </Link>

        {/* Profile Card */}
        <section className="glass-card rounded-2xl p-8 border border-white/10 shadow-2xl relative overflow-hidden animate-flash-shimmer">
          {/* Header & Avatar */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-white/10 pb-8 text-center sm:text-left">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-[2px] shadow-xl shadow-indigo-500/20">
                <div className="w-full h-full bg-[#0d1322] rounded-2xl flex items-center justify-center text-indigo-300 text-3xl font-extrabold">
                  {user?.name ? user.name.charAt(0).toUpperCase() : <CircleUserRound size={40} />}
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0b0f19] flex items-center justify-center">
                <CheckCircle2 size={12} className="text-white" />
              </span>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-2xl font-bold text-white">{user?.name || "Notification User"}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Active Member
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">{user?.emailId || "user@notifier.io"}</p>
              <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                  <Server size={12} /> Redis Worker Connected
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-300 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
                  <Sparkles size={12} /> API Access Granted
                </span>
              </div>
            </div>
          </div>

          {/* Account Details Form/List */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
                <CircleUserRound size={14} className="text-indigo-400" /> Full Name
              </span>
              <p className="text-sm font-medium text-white">{user?.name || "Not provided"}</p>
            </div>

            <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
                <Mail size={14} className="text-indigo-400" /> Primary Email
              </span>
              <p className="text-sm font-medium text-white">{user?.emailId || "Not provided"}</p>
            </div>

            <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
                <Shield size={14} className="text-emerald-400" /> Auth Security
              </span>
              <p className="text-sm font-medium text-white">JWT Bearer Protected</p>
            </div>

            <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
                <Key size={14} className="text-amber-400" /> Environment
              </span>
              <p className="text-sm font-medium text-white">Production Ready Node Engine</p>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}