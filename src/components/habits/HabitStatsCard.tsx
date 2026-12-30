import React from 'react';
import { Calendar, Award, Activity, TrendingUp, Percent } from 'lucide-react';
import { motion } from 'framer-motion';
import { getLocalDateString } from '../../utils/date';
import { calculateHabitAnalytics, habitPeriodKey } from '../../utils/habitAnalytics';

type HabitStatsCardProps = {
  habit: {
    id: string;
    title: string;
    completionDates: string[];
    createdAt: string;
    frequency?: 'daily' | 'weekly';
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
  const weekly = habit.frequency === 'weekly';
  const allStats = calculateHabitAnalytics(habit, 'all', today, false);
  const currentMonthPrefix = getLocalDateString(today).slice(0, 7);
  const monthShort = isRu
    ? ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'][currentMonth]
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][currentMonth];
  
  const stats = {
    daysThisMonth: new Set(allStats.filteredDates
      .filter((date) => date.startsWith(currentMonthPrefix))
      .map((date) => habitPeriodKey(date, habit.frequency))).size,
    totalDays: allStats.completedPeriods,
    currentStreak: allStats.currentStreak,
    bestStreak: allStats.bestStreak,
    dailyAverage: allStats.totalPeriods ? Number((allStats.completedPeriods / allStats.totalPeriods).toFixed(1)) : 0,
    overallRate: allStats.completionRate,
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
      suffix: weekly ? (isRu ? 'нед.' : 'Wk') : (isRu ? 'дн.' : 'Day'),
      label: isRu ? 'Серия сейчас' : 'Current Streak',
      color: 'bg-indigo-500/10 text-indigo-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-indigo-100 dark:bg-indigo-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-indigo-600 dark:text-indigo-400',
    },
    {
      icon: Award,
      value: stats.bestStreak,
      suffix: weekly ? (isRu ? 'нед.' : 'Wk') : (isRu ? 'дн.' : 'Days'),
      label: isRu ? 'Лучшая серия' : 'Best Streak',
      color: 'bg-orange-500/10 text-orange-500',
      wrapClass: 'p-1 min-[360px]:p-1.5 bg-orange-100 dark:bg-orange-900/30 rounded-md min-[360px]:rounded-lg',
      iconClass: 'w-3.5 h-3.5 min-[360px]:w-4 min-[360px]:h-4 text-orange-600 dark:text-orange-400',
    },
    {
      icon: Activity,
      value: stats.dailyAverage,
      label: weekly ? (isRu ? 'Среднее в неделю' : 'Weekly Avg.') : (isRu ? 'Среднее в день' : 'Daily Avg.'),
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

export default HabitStatsCard;
