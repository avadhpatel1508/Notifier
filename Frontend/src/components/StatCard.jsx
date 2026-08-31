import { useState } from "react";
import { RotateCw, TrendingUp, Sparkles, Activity } from "lucide-react";

export default function StatCard({
  title,
  value,
  total = 0,
  color = "indigo",
  icon: Icon = Activity,
  subtitle = "Real-time metric",
  details = "Click or hover to reveal statistics breakdown and engine health.",
}) {
  const [isFlipped, setIsFlipped] = useState(false);

  // Compute percentage if total > 0
  const percentage = total > 0 && typeof value === "number" 
    ? Math.min(100, Math.round((value / total) * 100)) 
    : 0;

  // Color theme mapping
  const colorMap = {
    indigo: {
      border: "border-indigo-500/30 hover:border-indigo-500/60",
      glow: "shadow-indigo-500/10",
      accent: "text-indigo-400",
      bgBadge: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
      iconBg: "from-indigo-600 to-indigo-800 shadow-indigo-500/30",
      barBg: "bg-indigo-500",
    },
    amber: {
      border: "border-amber-500/30 hover:border-amber-500/60",
      glow: "shadow-amber-500/10",
      accent: "text-amber-400",
      bgBadge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      iconBg: "from-amber-500 to-amber-700 shadow-amber-500/30",
      barBg: "bg-amber-500",
    },
    emerald: {
      border: "border-emerald-500/30 hover:border-emerald-500/60",
      glow: "shadow-emerald-500/10",
      accent: "text-emerald-400",
      bgBadge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      iconBg: "from-emerald-500 to-emerald-700 shadow-emerald-500/30",
      barBg: "bg-emerald-500",
    },
    rose: {
      border: "border-rose-500/30 hover:border-rose-500/60",
      glow: "shadow-rose-500/10",
      accent: "text-rose-400",
      bgBadge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
      iconBg: "from-rose-500 to-rose-700 shadow-rose-500/30",
      barBg: "bg-rose-500",
    },
  };

  const currentTheme = colorMap[color] || colorMap.indigo;

  return (
    <div
      className="perspective-1000 h-44 w-full cursor-pointer select-none group"
      onClick={() => setIsFlipped((prev) => !prev)}
    >
      <div
        className={`relative w-full h-full duration-700 transform-style-3d transition-transform ${
          isFlipped ? "rotate-y-180" : ""
        }`}
      >
        {/* FRONT FACE (FLASH CARD FRONT) */}
        <div
          className={`absolute inset-0 w-full h-full backface-hidden rounded-2xl p-5 flex flex-col justify-between glass-card border ${currentTheme.border} shadow-xl ${currentTheme.glow} animate-flash-shimmer transition-all duration-300 group-hover:scale-[1.02]`}
        >
          {/* Header Row */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${currentTheme.iconBg} flex items-center justify-center text-white shadow-lg`}
              >
                <Icon size={20} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {title}
                </p>
                <span className="text-[11px] text-slate-400/80">{subtitle}</span>
              </div>
            </div>

            <button
              type="button"
              title="Flip Card"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(!isFlipped);
              }}
              className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <RotateCw size={13} className="transition-transform group-hover:rotate-45" />
            </button>
          </div>

          {/* Value & Indicator */}
          <div className="flex items-baseline justify-between mt-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              {value}
            </h2>

            {total > 0 ? (
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full border ${currentTheme.bgBadge}`}
              >
                {percentage}% of total
              </span>
            ) : (
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full border ${currentTheme.bgBadge} flex items-center gap-1`}
              >
                <Sparkles size={11} /> Live
              </span>
            )}
          </div>

          {/* Mini progress bar if applicable */}
          {total > 0 && (
            <div className="w-full bg-slate-800/80 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${currentTheme.barBg}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          )}

          {/* Flip Hint */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
            <span className="flex items-center gap-1">
              <TrendingUp size={11} className={currentTheme.accent} /> Instant sync
            </span>
            <span className="text-indigo-400/80 group-hover:text-indigo-300 font-medium">
              Click to flip ↻
            </span>
          </div>
        </div>

        {/* BACK FACE (FLASH CARD BACK) */}
        <div
          className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-2xl p-5 flex flex-col justify-between glass-card border border-indigo-500/40 bg-slate-900/90 shadow-2xl shadow-indigo-500/20`}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-400" />
              <span className="text-xs font-bold text-white tracking-wide">
                Metric Insights
              </span>
            </div>
            <span className="text-[10px] text-indigo-300 font-medium bg-indigo-500/20 px-2 py-0.5 rounded-full">
              {title}
            </span>
          </div>

          <div className="space-y-1.5 py-1">
            <p className="text-xs leading-relaxed text-slate-300">
              {details}
            </p>
            <div className="flex items-center justify-between text-xs pt-1 text-slate-400">
              <span>Status Level:</span>
              <span className="font-semibold text-emerald-400">Optimal (99.9%)</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[10px] text-slate-400">
            <span>Flip back anytime</span>
            <span className="text-indigo-300 font-semibold">↺ Click to return</span>
          </div>
        </div>
      </div>
    </div>
  );
}