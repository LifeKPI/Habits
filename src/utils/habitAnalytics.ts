export type HabitAnalyticsRange = 'week' | 'month' | 'quarter' | 'year' | 'all';

export type HabitAnalyticsInput = {
  createdAt: string;
  completionDates: string[];
  frequency?: 'daily' | 'weekly';
};

const DAY_MS = 86_400_000;

function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dateOrdinal(value: string): number | null {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : (() => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '' : localDateKey(parsed);
  })();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [year, month, day] = date.split('-').map(Number);
  const utc = new Date(0);
  utc.setUTCFullYear(year, month - 1, day);
  utc.setUTCHours(0, 0, 0, 0);
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) return null;
  return utc.getTime() / DAY_MS;
}

function dateKey(ordinal: number): string {
  return new Date(ordinal * DAY_MS).toISOString().slice(0, 10);
}

function mondayOf(ordinal: number): number {
  return ordinal - (((ordinal + 3) % 7 + 7) % 7);
}

export function habitPeriodKey(date: string, frequency: 'daily' | 'weekly' = 'daily'): string | null {
  const ordinal = dateOrdinal(date);
  return ordinal === null ? null : dateKey(frequency === 'weekly' ? mondayOf(ordinal) : ordinal);
}

function subtractMonths(ordinal: number, months: number): number {
  const date = new Date(ordinal * DAY_MS);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date.getTime() / DAY_MS;
}

export function calculateHabitAnalytics(habit: HabitAnalyticsInput, range: HabitAnalyticsRange, now = new Date(), includeCalendar = true) {
  const today = dateOrdinal(localDateKey(now))!;
  const weekly = habit.frequency === 'weekly';
  const validDays = [...new Set((habit.completionDates || [])
    .map(dateOrdinal)
    .filter((value): value is number => value !== null && value <= today))]
    .sort((a, b) => a - b);
  const declaredStart = dateOrdinal(habit.createdAt) ?? today;
  // Backdated marks are supported by the tracker and must remain visible in analytics.
  const start = validDays.length ? Math.min(declaredStart, validDays[0]) : declaredStart;
  const periods = [...new Set(validDays.map((day) => weekly ? mondayOf(day) : day))].sort((a, b) => a - b);
  const step = weekly ? 7 : 1;

  let bestStreak = 0;
  let run = 0;
  periods.forEach((value, index) => {
    run = index > 0 && value - periods[index - 1] === step ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
  });
  const currentPeriod = weekly ? mondayOf(today) : today;
  const lastPeriod = periods[periods.length - 1];
  let currentStreak = 0;
  if (lastPeriod === currentPeriod || lastPeriod === currentPeriod - step) {
    let expected = lastPeriod;
    for (let i = periods.length - 1; i >= 0 && periods[i] === expected; i--, expected -= step) currentStreak++;
  }

  let rangeStart = start;
  if (range === 'week') rangeStart = Math.max(start, weekly ? mondayOf(today) : today - 6);
  if (range === 'month') rangeStart = Math.max(start, subtractMonths(today, 1) + 1);
  if (range === 'quarter') rangeStart = Math.max(start, subtractMonths(today, 3) + 1);
  if (range === 'year') rangeStart = Math.max(start, subtractMonths(today, 12) + 1);
  const filtered = validDays.filter((day) => day >= rangeStart);
  const completedPeriods = new Set(filtered.map((day) => weekly ? mondayOf(day) : day)).size;
  const totalPeriods = rangeStart > today ? 0 : weekly
    ? Math.floor((mondayOf(today) - mondayOf(rangeStart)) / 7) + 1
    : today - rangeStart + 1;
  const completedSet = new Set(filtered);
  const calendarData = [];
  for (let day = rangeStart; includeCalendar && day <= today; day++) {
    const utc = new Date(day * DAY_MS);
    calendarData.push({
      date: dateKey(day),
      isCompleted: completedSet.has(day),
      isToday: day === today,
      dayOfMonth: utc.getUTCDate(),
      column: day - mondayOf(day) + 1,
    });
  }
  return {
    totalPeriods,
    completedPeriods,
    completionRate: totalPeriods ? Math.round((completedPeriods / totalPeriods) * 100) : 0,
    currentStreak,
    bestStreak,
    calendarData,
    filteredDates: filtered.map(dateKey),
  };
}
