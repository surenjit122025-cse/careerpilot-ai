import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Info } from 'lucide-react';

const COLOR_VARIANTS = {
  indigo: {
    bg: 'from-indigo-900/30 via-slate-900/40 to-slate-950',
    border: 'border-indigo-500/30',
    iconBg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    text: 'text-indigo-400',
  },
  purple: {
    bg: 'from-purple-900/30 via-slate-900/40 to-slate-950',
    border: 'border-purple-500/30',
    iconBg: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
    text: 'text-purple-400',
  },
  emerald: {
    bg: 'from-emerald-900/30 via-slate-900/40 to-slate-950',
    border: 'border-emerald-500/30',
    iconBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    text: 'text-emerald-400',
  },
  sky: {
    bg: 'from-sky-900/30 via-slate-900/40 to-slate-950',
    border: 'border-sky-500/30',
    iconBg: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
    text: 'text-sky-400',
  },
  amber: {
    bg: 'from-amber-900/30 via-slate-900/40 to-slate-950',
    border: 'border-amber-500/30',
    iconBg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    text: 'text-amber-400',
  },
  teal: {
    bg: 'from-teal-900/30 via-slate-900/40 to-slate-950',
    border: 'border-teal-500/30',
    iconBg: 'bg-teal-500/10 border-teal-500/20 text-teal-400',
    text: 'text-teal-400',
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'indigo',
  trend = null, // { value: '+8%', direction: 'up' | 'down' }
  isDemo = false,
  badgeText = null,
}) {
  const colors = COLOR_VARIANTS[variant] || COLOR_VARIANTS.indigo;

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={`relative p-5 rounded-2xl bg-gradient-to-br ${colors.bg} border ${colors.border} shadow-lg backdrop-blur-md flex flex-col justify-between overflow-hidden group`}
    >
      {/* Background ambient glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-slate-400 tracking-wide">{title}</span>
        <div className={`p-2.5 rounded-xl border ${colors.iconBg} shadow-sm`}>
          {Icon}
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="space-y-1">
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">{value}</h3>
          {trend && (
            <span
              className={`inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                trend.direction === 'up'
                  ? 'text-emerald-400 bg-emerald-500/10'
                  : 'text-rose-400 bg-rose-500/10'
              }`}
            >
              {trend.direction === 'up' ? (
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
              )}
              {trend.value}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-[11px] text-slate-400 font-medium truncate">{subtitle}</p>
        )}
      </div>

      {/* Footer / Demo Badge */}
      <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
        {isDemo ? (
          <span className="inline-flex items-center gap-1 text-slate-500 font-mono">
            <Info className="w-3 h-3 text-slate-500" />
            <span>Benchmark Model</span>
          </span>
        ) : (
          <span className="text-emerald-400 font-mono font-medium">● Real-time synced</span>
        )}

        {badgeText && (
          <span className={`px-2 py-0.5 rounded-full font-semibold border ${colors.iconBg}`}>
            {badgeText}
          </span>
        )}
      </div>
    </motion.div>
  );
}
