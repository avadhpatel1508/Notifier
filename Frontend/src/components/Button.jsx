import { Loader2 } from "lucide-react";

export default function Button({
  children,
  type = "button",
  variant = "primary",
  loading = false,
  disabled = false,
  icon: Icon,
  className = "",
  ...props
}) {
  const variants = {
    primary:
      "bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white border border-white/20 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:brightness-110 active:scale-[0.99]",
    secondary:
      "bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 hover:border-white/20 shadow-sm active:scale-[0.99]",
    danger:
      "bg-gradient-to-r from-rose-600 to-red-600 text-white border border-white/20 shadow-lg shadow-rose-500/30 hover:shadow-rose-500/50 hover:brightness-110 active:scale-[0.99]",
    glass:
      "glass-panel text-white hover:bg-white/15 border border-white/15 shadow-md active:scale-[0.99]",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`relative w-full overflow-hidden rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${
        variants[variant] || variants.primary
      } ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {Icon && <Icon size={18} className="transition-transform group-hover:scale-110" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}