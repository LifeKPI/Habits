import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import type { Habit } from '../../types/habit';
import { calculateHabitAnalytics, type HabitAnalyticsRange } from '../../utils/habitAnalytics';
import { useLanguage } from '../../contexts/language-context';
import { useDevice } from '../../contexts/DeviceContext';

interface HabitStatsModalProps {
  habit: Habit;
  isOpen: boolean;
  onClose: () => void;
}

type TimeRange = HabitAnalyticsRange;

function viewportSize() {
  if (typeof window === 'undefined') return { width: '100vw', height: '100vh' };
  const zoom = Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
  return {
    width: `${(window.visualViewport?.width ?? window.innerWidth) / zoom}px`,
    height: `${(window.visualViewport?.height ?? window.innerHeight) / zoom}px`,
  };
}

export const HabitStatsModal: React.FC<HabitStatsModalProps> = ({ habit, isOpen, onClose }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const [viewport, setViewport] = useState(viewportSize);
  const { language } = useLanguage();
  const { deviceType } = useDevice();
  const ru = language === 'ru';
  const mobile = deviceType === 'mobile';
  const weekly = habit.frequency === 'weekly';
  const stats = useMemo(() => calculateHabitAnalytics(habit, timeRange), [habit, timeRange]);

  useEffect(() => {
    if (!isOpen) return;
    const updateViewport = () => setViewport(viewportSize());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('resize', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('resize', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(ru ? 'ru-RU' : 'en-US', {
      day: 'numeric', month: 'short', year: 'numeric',
    });
  };
  const rangeLabels: Record<TimeRange, string> = ru
    ? { week: 'Неделя', month: 'Месяц', quarter: 'Квартал', year: 'Год', all: 'Всё время' }
    : { week: 'Week', month: 'Month', quarter: 'Quarter', year: 'Year', all: 'All time' };
  const periodWord = (count: number) => {
    if (!ru) return weekly ? (count === 1 ? 'week' : 'weeks') : (count === 1 ? 'day' : 'days');
    const plural = new Intl.PluralRules('ru').select(count);
    const words = weekly ? { one: 'неделя', few: 'недели', many: 'недель' } : { one: 'день', few: 'дня', many: 'дней' };
    return words[plural as keyof typeof words] ?? words.many;
  };
  const totalPeriodWord = (count: number) => {
    if (!ru) return periodWord(count);
    const plural = new Intl.PluralRules('ru').select(count);
    return weekly ? (plural === 'one' ? 'недели' : 'недель') : (plural === 'one' ? 'дня' : 'дней');
  };
  const metrics = [
    { label: ru ? 'Выполнено' : 'Completed', value: stats.completedPeriods, detail: `${ru ? 'из' : 'of'} ${stats.totalPeriods} ${totalPeriodWord(stats.totalPeriods)}`, marker: 'bg-blue-100 dark:bg-blue-900/40' },
    { label: ru ? 'Процент' : 'Rate', value: `${stats.completionRate}%`, detail: ru ? 'выполнения' : 'completed', marker: 'bg-emerald-100 dark:bg-emerald-900/40' },
    { label: ru ? 'Текущая серия' : 'Current streak', value: stats.currentStreak, detail: `${periodWord(stats.currentStreak)} ${ru ? 'подряд' : 'in a row'}`, marker: 'bg-amber-100 dark:bg-amber-900/40' },
    { label: ru ? 'Лучшая серия' : 'Best streak', value: stats.bestStreak, detail: `${periodWord(stats.bestStreak)} ${ru ? 'подряд' : 'in a row'}`, marker: 'bg-violet-100 dark:bg-violet-900/40' },
  ];
  const title = ru ? 'Статистика привычки' : 'Habit statistics';
  const weekdays = ru ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div
      className={`habit-stats-overlay ${mobile ? 'habit-stats-overlay--mobile' : ''}`}
      style={{ width: viewport.width, height: viewport.height }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="habit-stats-title"
        className={`habit-stats-dialog ${mobile ? 'habit-stats-dialog--mobile' : ''} border border-gray-200 bg-gray-50 shadow-2xl dark:border-gray-700 dark:bg-gray-900`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="habit-stats-header border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
          {mobile && (
            <button type="button" className="habit-stats-close text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700" onClick={onClose} aria-label={ru ? 'Назад' : 'Back'}>
              <ArrowLeft aria-hidden="true" />
            </button>
          )}
          <div className="habit-stats-heading min-w-0">
            <h2 id="habit-stats-title" className="font-semibold text-gray-900 dark:text-white">{title}</h2>
            <p className="truncate text-gray-500 dark:text-gray-400" title={habit.title}>{habit.title}</p>
          </div>
          {!mobile && (
            <button type="button" className="habit-stats-close text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white" onClick={onClose} aria-label={ru ? 'Закрыть' : 'Close'}>
              <X aria-hidden="true" />
            </button>
          )}
          {mobile && <span className="habit-stats-close" aria-hidden="true" />}
        </div>

        <div className="habit-stats-scroll scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800">
          <div className="habit-stats-body">
            <div className="habit-stats-tabs" role="group" aria-label={ru ? 'Период статистики' : 'Statistics period'}>
              {(['week', 'month', 'quarter', 'year', 'all'] as TimeRange[]).map((range) => (
                <button
                  type="button"
                  key={range}
                  onClick={() => setTimeRange(range)}
                  aria-pressed={timeRange === range}
                  className={`relative overflow-hidden rounded-lg font-medium transition-colors ${timeRange === range
                    ? 'bg-[#4169FF] text-white shadow-md hover:bg-blue-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}`}
                >
                  {timeRange === range && <span className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light" aria-hidden="true" />}
                  <span className="relative">{rangeLabels[range]}</span>
                </button>
              ))}
            </div>

            <div className="habit-stats-metrics">
              {metrics.map((metric) => (
                <div key={metric.label} className="habit-stats-metric rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                  <div className="habit-stats-metric-label text-gray-600 dark:text-gray-300">
                    <span className={`habit-stats-marker rounded-full ${metric.marker}`} aria-hidden="true" />
                    <span>{metric.label}</span>
                  </div>
                  <div className="habit-stats-value font-semibold tabular-nums text-gray-900 dark:text-white">{metric.value}</div>
                  <div className="habit-stats-detail text-gray-500 dark:text-gray-400">{metric.detail}</div>
                </div>
              ))}
            </div>

            <section className="habit-stats-section rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
              <h3 className="habit-stats-section-title font-semibold text-gray-900 dark:text-white">{ru ? 'Календарь выполнения' : 'Completion calendar'}</h3>
              <div className="habit-stats-calendar">
                {weekdays.map((day) => <div key={day} className="habit-stats-weekday text-gray-500 dark:text-gray-400">{day}</div>)}
                {stats.calendarData.map((day, index) => (
                  <div
                    key={day.date}
                    style={index === 0 ? { gridColumnStart: day.column } : undefined}
                    className={`habit-stats-day ${day.isCompleted
                      ? 'bg-[#4169FF] text-white'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'} ${day.isToday ? 'ring-2 ring-blue-400 ring-inset' : ''}`}
                    title={`${formatDate(day.date)}: ${day.isCompleted ? (ru ? 'Выполнено' : 'Completed') : (ru ? 'Не выполнено' : 'Not completed')}`}
                  >{day.dayOfMonth}</div>
                ))}
              </div>
              <div className="habit-stats-legend text-gray-500 dark:text-gray-400">
                <span><i className="bg-[#4169FF]" />{ru ? 'Выполнено' : 'Completed'}</span>
                <span><i className="bg-white ring-2 ring-inset ring-blue-400 dark:bg-gray-800" />{ru ? 'Сегодня' : 'Today'}</span>
                <span><i className="bg-gray-100 dark:bg-gray-700" />{ru ? 'Не выполнено' : 'Not completed'}</span>
              </div>
            </section>

            {stats.filteredDates.length > 0 && (
              <section className="habit-stats-section rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <h3 className="habit-stats-section-title font-semibold text-gray-900 dark:text-white">{ru ? 'Выполненные дни' : 'Completed days'}</h3>
                <div className="habit-stats-completed">
                  {[...stats.filteredDates].sort((a, b) => b.localeCompare(a)).map((date) => (
                    <div key={date} className="habit-stats-completed-date rounded-md bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200">{formatDate(date)}</div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
