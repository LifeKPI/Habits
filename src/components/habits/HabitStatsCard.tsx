import React from 'react';
import { Calendar, Award, Activity, TrendingUp, Percent } from 'lucide-react';
import { motion } from 'framer-motion';
import { getLocalDateString, normalizeToLocalDateKey } from '../../utils/date';

type HabitStatsCardProps = {
  habit: {
    id: string;
    title: string;
    completionDates: string[];
    createdAt: string;
  };
  /** Светлая сетка как на мобильном экране деталей */
  variant?: 'dark' | 'light';
  hideTitle?: boolean;
  language?: string;
};

function HabitStatsCard({
  habit,
  variant = 'dark',
  hideTitle = false,
  language = 'en',
}: HabitStatsCardProps) {
  const isRu = language === 'ru';
  // Calculate statistics
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const monthShort = isRu
    ? ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][currentMonth]
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][currentMonth];
  
  const stats = {
    daysThisMonth: habit.completionDates.filter(date => {
      const [year, month] = date.split('-').map(Number);
      return year === currentYear && month - 1 === currentMonth;
    }).length,
    
    totalDays: habit.completionDates.length,
    
    currentStreak: calculateCurrentStreak(habit.completionDates),

    bestStreak: calculateBestStreak(habit.completionDates),

    dailyAverage: calculateDailyAverage(habit.completionDates),
    
    overallRate: calculateOverallRate(habit.completionDates, habit.createdAt)
  };

  /** Обёртка иконки + класс иконки — как карточки в HabitAnalytics (cyan / teal / …) */
  const statCards = [
    {
      icon: Calendar,
      value: stats.daysThisMonth,
      label: isRu ? `Успех в ${monthShort}` : `success in ${monthShort}`,
      color: 'bg-blue-500/10 text-blue-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-cyan-100 dark:bg-cyan-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-cyan-600 dark:text-cyan-400',
    },
    {
      icon: Activity,
      value: stats.totalDays,
      label: isRu ? 'Всего успехов' : 'Total Success',
      color: 'bg-emerald-500/10 text-emerald-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-teal-100 dark:bg-teal-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-teal-600 dark:text-teal-400',
    },
    {
      icon: TrendingUp,
      value: stats.currentStreak,
      suffix: isRu ? 'дн.' : 'Day',
      label: isRu ? 'Серия сейчас' : 'Current Streak',
      color: 'bg-indigo-500/10 text-indigo-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-indigo-600 dark:text-indigo-400',
    },
    {
      icon: Award,
      value: stats.bestStreak,
      suffix: isRu ? 'дн.' : 'Days',
      label: isRu ? 'Лучшая серия' : 'Best Streak',
      color: 'bg-orange-500/10 text-orange-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-orange-100 dark:bg-orange-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-orange-600 dark:text-orange-400',
    },
    {
      icon: Activity,
      value: stats.dailyAverage,
      label: isRu ? 'Среднее в день' : 'Daily Avg.',
      color: 'bg-pink-500/10 text-pink-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-violet-100 dark:bg-violet-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-violet-600 dark:text-violet-400',
    },
    {
      icon: Percent,
      value: stats.overallRate,
      suffix: '%',
      label: isRu ? 'За всё время' : 'Overall Rate',
      color: 'bg-yellow-500/10 text-yellow-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-amber-100 dark:bg-amber-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-amber-600 dark:text-amber-400',
    },
  ];

  if (variant === 'light') {
    return (
      <div className="grid grid-cols-2 gap-2 min-[360px]:gap-2.5 sm:gap-3 lg:grid-cols-4 lg:gap-3">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="rounded-md border border-transparent bg-white p-2 shadow-sm min-[360px]:rounded-lg min-[360px]:p-2.5 sm:p-3 dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="flex items-center space-x-2 min-[360px]:space-x-3">
              <div className={`shrink-0 ${stat.wrapClass}`}>
                <stat.icon className={stat.iconClass} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-[10px] leading-snug text-gray-500 min-[360px]:text-xs dark:text-gray-400">
                  {stat.label}
                </span>
                <span className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900 min-[360px]:text-base dark:text-white">
                  {stat.value}
                  {stat.suffix ? (stat.suffix === '%' ? stat.suffix : ` ${stat.suffix}`) : null}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-900 p-6">
      {!hideTitle && (
        <div className="mb-8 flex items-center justify-between">
          <h3 className="text-xl font-semibold text-white">{habit.title}</h3>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-500/20">
            <Award className="h-5 w-5 text-yellow-500" />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="rounded-xl bg-gray-800 p-4"
          >
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${stat.color}`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-bold text-white">{stat.value}</span>
              {stat.suffix && <span className="text-sm text-gray-400">{stat.suffix}</span>}
            </div>
            <p className="mt-1 text-sm text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// Utility functions
function calculateCurrentStreak(dates: string[]): number {
  if (!dates.length) return 0;
  
  const sortedDates = [...dates].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  if (sortedDates[0] !== today && sortedDates[0] !== yesterday) return 0;
  
  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const curr = new Date(sortedDates[i-1]);
    const prev = new Date(sortedDates[i]);
    const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    
    if (diffDays === 1) streak++;
    else break;
  }
  
  return streak;
}

function calculateBestStreak(dates: string[]): number {
  if (!dates.length) return 0;
  
  const sortedDates = [...dates].sort();
  let currentStreak = 1;
  let bestStreak = 1;
  
  for (let i = 1; i < sortedDates.length; i++) {
    const curr = new Date(sortedDates[i]);
    const prev = new Date(sortedDates[i-1]);
    const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    
    if (diffDays === 1) {
      currentStreak++;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }
  
  return bestStreak;
}

function calculateDailyAverage(dates: string[]): number {
  if (!dates.length) return 0;
  const today = new Date();
  const firstDate = new Date(dates[0]);
  const days = Math.ceil((today.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24));
  return Number((dates.length / days).toFixed(1));
}

function calculateOverallRate(dates: string[], createdAt: string): number {
  if (!createdAt || !dates.length) return 0;
  const startDate = new Date(createdAt);
  if (Number.isNaN(startDate.getTime())) return 0;

  const todayKey = getLocalDateString();
  const startKey = getLocalDateString(startDate);
  const normalized = dates.map((d) => normalizeToLocalDateKey(d));
  const uniqueCompletedDays = new Set(
    normalized.filter((d) => d >= startKey && d <= todayKey),
  ).size;

  const today = new Date();
  const totalDays = Math.max(
    1,
    Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)),
  );
  const pct = (uniqueCompletedDays / totalDays) * 100;
  return Number(Math.min(100, Math.max(0, pct)).toFixed(2));
}

export default HabitStatsCard;