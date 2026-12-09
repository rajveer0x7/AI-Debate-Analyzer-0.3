import React from 'react';

export default function MetricCard({
  title,
  icon: Icon,
  score,
  rating,
  ratingColor = 'blue',
  details = [],
  explanation,
  accent = 'blue'
}) {
  const safeScore = score !== undefined ? Math.max(0, Math.min(100, Math.round(score))) : null;

  // Color schemes
  const colorMap = {
    blue: {
      bar: 'bg-gradient-to-r from-blue-600 to-cyan-500',
      badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
      iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    emerald: {
      bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
      badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    indigo: {
      bar: 'bg-gradient-to-r from-indigo-600 to-purple-500',
      badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
      iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    },
    amber: {
      bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
      badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    purple: {
      bar: 'bg-gradient-to-r from-purple-600 to-pink-500',
      badge: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20',
      iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    }
  };

  const scheme = colorMap[accent] || colorMap.blue;

  return (
    <div className="liquid-glass liquid-glass-interactive rounded-2xl p-5 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2.5">
            <div className={`p-2 rounded-xl ${scheme.iconBg} ring-1 ring-white/30 dark:ring-white/10`}>
              {Icon && <Icon className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{title}</h3>
              {rating && (
                <span className={`inline-block px-2 py-0.5 mt-0.5 text-xs font-medium rounded-full border backdrop-blur-xs ${scheme.badge}`}>
                  {rating}
                </span>
              )}
            </div>
          </div>
          {safeScore !== null && (
            <div className="text-right">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">{safeScore}</span>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">/100</span>
            </div>
          )}
        </div>

        {/* Progress Bar with Liquid Glow */}
        {safeScore !== null && (
          <div className="w-full bg-slate-200/60 dark:bg-slate-800/80 h-2 rounded-full overflow-hidden mb-3 p-[1px]">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out shadow-xs ${scheme.bar}`}
              style={{ width: `${safeScore}%` }}
            />
          </div>
        )}

        {/* Explanation */}
        {explanation && (
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
            {explanation}
          </p>
        )}
      </div>

      {/* Sub-metrics Pills */}
      {details && details.length > 0 && (
        <div className="pt-3 border-t border-white/40 dark:border-white/10 grid grid-cols-2 gap-2 text-xs">
          {details.map((item, idx) => (
            <div key={idx} className="liquid-glass-subtle rounded-lg p-2 flex flex-col">
              <span className="text-slate-400 dark:text-slate-400 text-[10px] uppercase font-medium">{item.label}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
