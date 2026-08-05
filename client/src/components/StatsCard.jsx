import React from 'react';

const StatsCard = ({ title, value, icon, description, trend, trendType = 'neutral' }) => {
  let trendColor = 'text-gray-500 dark:text-gray-400';
  if (trendType === 'positive') trendColor = 'text-emerald-500';
  if (trendType === 'negative') trendColor = 'text-rose-500';

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-sm border hover:shadow-md transition-all duration-300 flex items-center justify-between">
      <div className="space-y-2">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400 block">
          {title}
        </span>
        <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
          {value}
        </h3>
        {description && (
          <div className="flex items-center gap-1.5 mt-1 text-xs">
            {trend && <span className={`font-semibold ${trendColor}`}>{trend}</span>}
            <span className="text-gray-400 dark:text-gray-500">{description}</span>
          </div>
        )}
      </div>
      <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
        {icon}
      </div>
    </div>
  );
};

export default StatsCard;
