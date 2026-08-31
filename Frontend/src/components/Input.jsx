export default function Input({
  label,
  error,
  icon: Icon,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 text-slate-400 pointer-events-none">
            <Icon size={18} />
          </div>
        )}

        <input
          {...props}
          className={`w-full rounded-xl glass-input px-4 py-3 text-sm text-white placeholder-slate-500 transition-all duration-200 outline-none ${
            Icon ? "pl-11" : ""
          } ${
            error
              ? "border-rose-500/60 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30"
              : "border-white/10 hover:border-white/20 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
          } ${className}`}
        />
      </div>

      {error && (
        <p className="text-xs text-rose-400 mt-1">{error}</p>
      )}
    </div>
  );
}