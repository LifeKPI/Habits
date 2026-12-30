import React, { useState, useMemo } from 'react';
import { X, Calendar, TrendingUp, Target, Clock, BarChart3, CalendarDays } from 'lucide-react';
import type { Habit } from '../../types/habit';

interface HabitStatsModalProps {
  habit: Habit;
  isOpen: boolean;
  onClose: () => void;
}

type TimeRange = 'week' | 'month' | 'quarter' | 'year' | 'all';

export const HabitStatsModal: React.FC<HabitStatsModalProps> = ({
  habit,
  isOpen,
  onClose,
}) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('month');

  if (!isOpen) return null;

  // Отладочная информация
  console.log('HabitStatsModal открыт для привычки:', habit.title);

  // Вычисляем статистику
  const stats = useMemo(() => {
    const completionDates = habit.completionDates || [];
    const today = new Date();
    
    // Определяем диапазон дат
    let startDate: Date;
    switch (timeRange) {
      case 'week':
        startDate = new Date(today);
        startDate.setDate(today.getDate() - 7);
        break;
      case 'month':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 1);
        break;
      case 'quarter':
        startDate = new Date(today);
        startDate.setMonth(today.getMonth() - 3);
        break;
      case 'year':
        startDate = new Date(today);
        startDate.setFullYear(today.getFullYear() - 1);
        break;
      default:
        startDate = new Date(habit.createdAt);
    }

    // Фильтруем даты по диапазону
    const filteredDates = completionDates.filter(date => {
      const dateObj = new Date(date);
      return dateObj >= startDate && dateObj <= today;
    });

    // Вычисляем общее количество дней в диапазоне
    const totalDays = Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Вычисляем процент выполнения
    const completionRate = totalDays > 0 ? Math.round((filteredDates.length / totalDays) * 100) : 0;

    // Вычисляем текущую серию
    const sortedDates = completionDates
      .map(date => new Date(date))
      .sort((a, b) => b.getTime() - a.getTime());

    let currentStreak = 0;
    let checkDate = new Date(today);
    checkDate.setHours(0, 0, 0, 0);

    for (const date of sortedDates) {
      const dateStr = date.toISOString().split('T')[0];
      const checkDateStr = checkDate.toISOString().split('T')[0];
      
      if (dateStr === checkDateStr) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Вычисляем лучшую серию
    let bestStreak = 0;
    let tempStreak = 0;
    let prevDate: Date | null = null;

    for (const date of sortedDates) {
      if (prevDate) {
        const diffDays = Math.ceil((prevDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak++;
        } else {
          bestStreak = Math.max(bestStreak, tempStreak);
          tempStreak = 1;
        }
      } else {
        tempStreak = 1;
      }
      prevDate = date;
    }
    bestStreak = Math.max(bestStreak, tempStreak);

    // Создаем календарь для визуализации
    const calendarData = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= today) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const isCompleted = completionDates.includes(dateStr);
      const isToday = dateStr === today.toISOString().split('T')[0];
      
      calendarData.push({
        date: dateStr,
        isCompleted,
        isToday,
        dayOfWeek: currentDate.getDay(),
        dayOfMonth: currentDate.getDate()
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return {
      totalDays,
      completedDays: filteredDates.length,
      completionRate,
      currentStreak,
      bestStreak,
      calendarData,
      filteredDates
    };
  }, [habit, timeRange]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTimeRangeLabel = (range: TimeRange) => {
    switch (range) {
      case 'week': return 'Неделя';
      case 'month': return 'Месяц';
      case 'quarter': return 'Квартал';
      case 'year': return 'Год';
      case 'all': return 'Все время';
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800 hover:scrollbar-thumb-gray-400 dark:hover:scrollbar-thumb-gray-500">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Статистика привычки: {habit.title || 'Неизвестная привычка'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Выбор периода */}
          <div className="flex flex-wrap gap-2">
            {(['week', 'month', 'quarter', 'year', 'all'] as TimeRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {getTimeRangeLabel(range)}
              </button>
            ))}
          </div>

          {/* Основная статистика */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-blue-500" />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  Выполнено
                </span>
              </div>
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {stats.completedDays}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400">
                из {stats.totalDays} дней
              </div>
            </div>

            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-700 dark:text-green-300">
                  Процент
                </span>
              </div>
              <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                {stats.completionRate}%
              </div>
              <div className="text-xs text-green-600 dark:text-green-400">
                выполнения
              </div>
            </div>

            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-orange-500" />
                <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                  Текущая серия
                </span>
              </div>
              <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                {stats.currentStreak}
              </div>
              <div className="text-xs text-orange-600 dark:text-orange-400">
                дней подряд
              </div>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CalendarDays className="w-5 h-5 text-purple-500" />
                <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                  Лучшая серия
                </span>
              </div>
              <div className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                {stats.bestStreak}
              </div>
              <div className="text-xs text-purple-600 dark:text-purple-400">
                дней подряд
              </div>
            </div>
          </div>

          {/* Календарь визуализации */}
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Календарь выполнения
            </h3>
            
            <div className="grid grid-cols-7 gap-1 text-xs">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
                <div key={day} className="p-2 text-center font-medium text-gray-500 dark:text-gray-400">
                  {day}
                </div>
              ))}
              
              {stats.calendarData.map((day, index) => (
                <div
                  key={day.date}
                  className={`p-2 text-center rounded ${
                    day.isCompleted
                      ? 'bg-green-500 text-white'
                      : day.isToday
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                  title={`${formatDate(day.date)}: ${day.isCompleted ? 'Выполнено' : 'Не выполнено'}`}
                >
                  {day.dayOfMonth}
                </div>
              ))}
            </div>
            
            <div className="flex items-center gap-4 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Выполнено</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Сегодня</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <span className="text-gray-600 dark:text-gray-400">Не выполнено</span>
              </div>
            </div>
          </div>

          {/* Список выполненных дней */}
          {stats.filteredDates.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Выполненные дни
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {stats.filteredDates
                  .sort((a, b) => b.localeCompare(a))
                  .map((date) => (
                    <div
                      key={date}
                      className="flex items-center gap-2 p-2 bg-green-100 dark:bg-green-900/30 rounded-lg"
                    >
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-800 dark:text-green-200">
                        {formatDate(date)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
