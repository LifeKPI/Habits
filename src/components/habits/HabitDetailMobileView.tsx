'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Plus, Pencil, Trash2 } from 'lucide-react';
import type { Habit } from '../../types/habit';
import { habitIcons } from '../../types/habit';
import { cn } from '../../utils/cn';
import { getLocalDateString, normalizeToLocalDateKey, parseLocalDateFromKey } from '../../utils/date';
import HabitStatsCard from './HabitStatsCard';

/** Как в WeeklyHabitTracker — блик на выполненной ячейке */
const COMPLETED_CELL_SHINE =
  'pointer-events-none absolute inset-0 z-0 rounded-md bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light min-[380px]:rounded-lg';

type Props = {
  habit: Habit;
  allHabits: Habit[];
  isRu: boolean;
  onClose: () => void;
  onPickHabit: (h: Habit) => void;
  onAddHabit: () => void;
  onEditHabit?: (h: Habit) => void;
  onToggleHabitDate?: (habitId: string, dateKey: string, shouldComplete: boolean) => void | Promise<void>;
  onConfirmDeleteHabit?: (habitId: string) => void | Promise<void>;
};

const MONTH_NAMES_RU = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
] as const;
const MONTH_NAMES_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Понедельник недели, в которой лежит дата (как в GitHub contribution graph). */
function getMondayOfWeek(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  const day = x.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  x.setDate(x.getDate() + diff);
  return x;
}

function getMonthGrid(monthStart: Date) {
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const firstDow = new Date(year, month, 1).getDay();
  const offset = (firstDow + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<{ date: Date; inMonth: boolean }> = [];
  const prevMonthLast = new Date(year, month, 0).getDate();
  for (let i = 0; i < offset; i++) {
    const day = prevMonthLast - offset + i + 1;
    cells.push({ date: new Date(year, month - 1, day), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const next = cells.length - offset - daysInMonth + 1;
    cells.push({ date: new Date(year, month + 1, next), inMonth: false });
  }
  while (cells.length < 42) {
    const last = cells[cells.length - 1]!.date;
    cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false });
  }
  return cells;
}

function HabitDetailMobileView({
  habit,
  allHabits,
  isRu,
  onClose,
  onPickHabit,
  onAddHabit,
  onEditHabit,
  onToggleHabitDate,
  onConfirmDeleteHabit,
}: Props) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const anchorDay = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [cursorMonth, setCursorMonth] = useState(() => startOfMonth(anchorDay));

  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const monthLabel = useMemo(() => {
    const y = cursorMonth.getFullYear();
    const m = cursorMonth.getMonth();
    const name = isRu ? MONTH_NAMES_RU[m] : MONTH_NAMES_EN[m];
    return `${name} ${y}`;
  }, [cursorMonth, isRu]);

  const grid = useMemo(() => getMonthGrid(cursorMonth), [cursorMonth]);

  /** ~53 недели: колонка = неделя (пн–вс), слева старые — как contribution graph */
  const contributionWeeks = useMemo(() => {
    const t = new Date(today);
    const currentMonday = getMondayOfWeek(t);
    const columns: Array<Array<{ key: string; date: Date; future: boolean }>> = [];
    for (let w = 0; w < 53; w++) {
      const monday = new Date(currentMonday);
      monday.setDate(currentMonday.getDate() - (52 - w) * 7);
      const col: Array<{ key: string; date: Date; future: boolean }> = [];
      for (let d = 0; d < 7; d++) {
        const day = new Date(monday);
        day.setDate(monday.getDate() + d);
        col.push({
          key: getLocalDateString(day),
          date: day,
          future: day.getTime() > t.getTime(),
        });
      }
      columns.push(col);
    }
    return columns;
  }, [today]);

  const habitCreatedDay = useMemo(() => {
    if (!habit.createdAt) return null;
    try {
      const k = normalizeToLocalDateKey(habit.createdAt);
      const d = parseLocalDateFromKey(k);
      d.setHours(0, 0, 0, 0);
      return d;
    } catch {
      return null;
    }
  }, [habit.createdAt]);

  const completionsSet = useMemo(() => {
    const s = new Set<string>();
    for (const raw of habit.completionDates ?? []) {
      s.add(normalizeToLocalDateKey(raw));
    }
    return s;
  }, [habit.completionDates]);

  const toggleCompletionForDay = useCallback(
    (day: Date) => {
      const dateKey = getLocalDateString(day);
      const wasDone = completionsSet.has(dateKey);
      void onToggleHabitDate?.(habit.id, dateKey, !wasDone);
    },
    [completionsSet, habit.id, onToggleHabitDate]
  );

  useEffect(() => {
    if (!sheetOpen) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const el = sheetRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setSheetOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [sheetOpen]);

  useEffect(() => {
    if (!showDeleteConfirm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDeleteConfirm(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showDeleteConfirm]);

  const weekdayLabels = isRu ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const hasCustomColor = Boolean(habit.color && habit.color.trim() !== '');
  const habitColor = habit.color?.trim() ?? '';

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden bg-[var(--theme-bg)] text-[var(--theme-text)]">
      <div className="flex w-full min-w-0 shrink-0 flex-col border-b border-[color:var(--theme-border)] bg-[var(--theme-bg)]">
        <div className="flex w-full min-w-0 items-center gap-1.5 px-2 pb-1 pt-[env(safe-area-inset-top,0px)] min-[380px]:gap-2 min-[380px]:px-3 min-[380px]:pb-1.5">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-transparent text-[var(--theme-text)] transition-colors hover:bg-black/[0.05] active:scale-95 dark:hover:bg-white/[0.08] min-[380px]:h-10 min-[380px]:w-10"
            aria-label={isRu ? 'Назад' : 'Back'}
          >
            <ArrowLeft className="h-4 w-4 min-[380px]:h-[18px] min-[380px]:w-[18px]" />
          </button>
          <div className="flex min-w-0 flex-1 items-center justify-center px-1">
            <div className="w-full truncate text-center text-sm font-semibold leading-tight min-[380px]:text-base">
              {habit.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-transparent text-[var(--theme-text)] transition-colors hover:bg-black/[0.05] active:scale-95 dark:hover:bg-white/[0.08] min-[380px]:h-10 min-[380px]:w-10"
            aria-label={isRu ? 'Добавить привычку' : 'Add habit'}
          >
            <Plus className="h-4 w-4 min-[380px]:h-[18px] min-[380px]:w-[18px]" />
          </button>
        </div>
        <div className="flex min-w-0 gap-1.5 overflow-x-auto px-2 pb-2 pt-0 min-[380px]:gap-2 min-[380px]:px-3 min-[380px]:pb-2.5">
          {allHabits.map((h) => {
            const active = h.id === habit.id;
            const CategoryIcon = habitIcons[h.category as keyof typeof habitIcons] || habitIcons.Общее;
            const stripHasCustom = Boolean(h.color && h.color.trim() !== '');
            const stripColor = h.color?.trim() ?? '';
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => onPickHabit(h)}
                title={h.title}
                aria-label={h.title}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors min-[380px]:h-9 min-[380px]:w-9',
                  active &&
                    !stripHasCustom &&
                    'border-blue-500 bg-blue-500 text-white shadow-sm',
                  active && stripHasCustom && 'border-transparent text-white shadow-sm',
                  !active &&
                    'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800'
                )}
                style={
                  active && stripHasCustom
                    ? { backgroundColor: stripColor, borderColor: stripColor }
                    : undefined
                }
              >
                <CategoryIcon className="h-4 w-4 shrink-0 min-[380px]:h-[18px] min-[380px]:w-[18px]" aria-hidden />
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent dark:scrollbar-thumb-gray-600 dark:scrollbar-track-transparent h-full min-h-0 overflow-y-auto overscroll-y-contain">
          <div className="flex min-h-full flex-col px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[380px]:px-3 min-[380px]:pt-3 min-[380px]:pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="min-w-0 rounded-xl border-[0.5px] border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 min-[380px]:p-5">
              <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 min-[380px]:h-9 min-[380px]:w-9"
                onClick={() => setCursorMonth((m) => addMonths(m, -1))}
                aria-label={isRu ? 'Предыдущий месяц' : 'Previous month'}
              >
                <ChevronLeft className="h-4 w-4 min-[380px]:h-5 min-[380px]:w-5" />
              </button>
              <div className="text-xs font-semibold min-[380px]:text-sm">{monthLabel}</div>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded-xl text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 min-[380px]:h-9 min-[380px]:w-9"
                onClick={() => setCursorMonth((m) => addMonths(m, 1))}
                aria-label={isRu ? 'Следующий месяц' : 'Next month'}
              >
                <ChevronRight className="h-4 w-4 min-[380px]:h-5 min-[380px]:w-5" />
              </button>
              </div>

              <div className="mt-2 grid grid-cols-7 gap-0.5 text-[9px] font-semibold text-gray-500 dark:text-gray-400 min-[380px]:mt-2.5 min-[380px]:gap-1 min-[380px]:text-[10px]">
              {weekdayLabels.map((w) => (
                <div key={w} className="py-0.5 text-center min-[380px]:py-1">
                  {w}
                </div>
              ))}
              </div>

              <div className="mt-0.5 grid grid-cols-7 gap-0.5 min-[380px]:mt-1 min-[380px]:gap-1">
              {grid.map(({ date, inMonth }, idx) => {
                const key = getLocalDateString(date);
                const done = completionsSet.has(key);
                const isToday = isSameDay(date, today);
                const future = date.getTime() > today.getTime();

                return (
                  <button
                    key={`${key}-${idx}`}
                    type="button"
                    disabled={future}
                    onClick={() => {
                      if (!inMonth) setCursorMonth(startOfMonth(date));
                      if (!future) toggleCompletionForDay(date);
                    }}
                    className={cn(
                      'relative flex aspect-square max-h-[34px] min-h-0 min-w-0 max-w-full items-center justify-center rounded-md border-2 p-0.5 text-[10px] font-bold leading-none transition-all duration-200 active:scale-[0.97] min-[380px]:max-h-[42px] min-[360px]:rounded-lg min-[380px]:text-xs',
                      done && 'relative overflow-hidden text-white',
                      !inMonth && 'border-transparent text-gray-300 dark:text-gray-600',
                      inMonth &&
                        !done &&
                        !future &&
                        'border-gray-300 bg-gray-50 text-gray-900 dark:border-gray-600 dark:bg-gray-900/50 dark:text-white',
                      inMonth && future && 'cursor-not-allowed border-transparent text-gray-300 dark:text-gray-600',
                      done &&
                        !hasCustomColor &&
                        'border-blue-500 bg-blue-500 text-white hover:bg-blue-600 dark:hover:bg-blue-600',
                      done && hasCustomColor && 'border-transparent text-white',
                      !done &&
                        !hasCustomColor &&
                        isToday &&
                        inMonth &&
                        'border-blue-500 dark:border-blue-500',
                      !done && hasCustomColor && isToday && inMonth && 'border-gray-300 dark:border-gray-600'
                    )}
                    style={
                      done && hasCustomColor
                        ? { backgroundColor: habitColor, borderColor: habitColor }
                        : !done && hasCustomColor && isToday && inMonth
                          ? { borderColor: habitColor }
                          : undefined
                    }
                  >
                    {done && <div className={COMPLETED_CELL_SHINE} aria-hidden />}
                    <span className="relative z-10 tabular-nums">{date.getDate()}</span>
                  </button>
                );
              })}
              </div>
            </div>

            <div className="mt-2 min-[380px]:mt-3">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <div className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 min-[380px]:text-xs">
                {isRu ? 'Активность' : 'Activity'}
              </div>
              <div className="text-[9px] text-gray-400 dark:text-gray-500 min-[380px]:text-[10px]">
                {isRu ? 'За ~год' : '~1 year'}
              </div>
              </div>
              <section
              className="mt-1.5 w-full min-w-0 pb-1 min-[380px]:mt-2"
              aria-label={
                isRu
                  ? 'Тепловая карта выполнения по дням за последний год'
                  : 'Yearly activity heatmap'
              }
              >
              <div className="flex w-full min-w-0 gap-[2px]">
                {contributionWeeks.map((col, wi) => (
                    <div key={wi} className="flex min-w-0 flex-1 flex-col gap-[2px]">
                      {col.map((cell) => {
                        const done = completionsSet.has(cell.key);
                        const beforeHabit = Boolean(
                          habitCreatedDay && cell.date.getTime() < habitCreatedDay.getTime()
                        );
                        return (
                          <button
                            key={cell.key}
                            type="button"
                            aria-label={`${cell.key}${done ? (isRu ? ', выполнено' : ', completed') : ''}`}
                            onClick={() => {
                              setCursorMonth(startOfMonth(cell.date));
                              if (!cell.future && !beforeHabit) toggleCompletionForDay(cell.date);
                            }}
                            className={cn(
                              'aspect-square w-full min-w-0 max-w-full shrink-0 rounded-[1.5px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--theme-bg)] dark:focus-visible:ring-gray-500',
                              cell.future && 'cursor-default bg-black/[0.07] dark:bg-white/[0.08]',
                              !cell.future &&
                                beforeHabit &&
                                'cursor-pointer bg-black/[0.05] dark:bg-white/[0.06]',
                              !cell.future &&
                                !beforeHabit &&
                                !done &&
                                'cursor-pointer bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600',
                              !cell.future && !beforeHabit && done && !hasCustomColor && 'cursor-pointer bg-blue-500 shadow-sm',
                              !cell.future && !beforeHabit && done && hasCustomColor && 'cursor-pointer shadow-sm'
                            )}
                            style={
                              done && hasCustomColor ? { backgroundColor: habitColor } : undefined
                            }
                          />
                        );
                      })}
                    </div>
                  ))}
              </div>
              </section>
              <div className="mt-1.5 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[9px] text-gray-500 dark:text-gray-400 min-[380px]:mt-2 min-[380px]:text-[10px]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-gray-200 dark:bg-gray-700" aria-hidden />
                {isRu ? 'нет' : 'none'}
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className={cn(
                    'h-2.5 w-2.5 shrink-0 rounded-[2px]',
                    !hasCustomColor && 'bg-blue-500',
                    hasCustomColor && 'border border-transparent'
                  )}
                  style={hasCustomColor ? { backgroundColor: habitColor } : undefined}
                  aria-hidden
                />
                {isRu ? 'выполнено' : 'done'}
              </span>
            </div>
            </div>

            <div className="mt-2 min-[380px]:mt-3">
              <HabitStatsCard habit={habit} language={isRu ? 'ru' : 'en'} variant="light" hideTitle />
            </div>

            {(onEditHabit || onConfirmDeleteHabit) && (
              <div className="mt-auto mb-[50px] flex w-full min-w-0 flex-row gap-2 pt-2 pb-4 min-[380px]:gap-3 min-[380px]:pt-3 min-[380px]:pb-6">
                {onEditHabit ? (
                  <button
                    type="button"
                    onClick={() => onEditHabit(habit)}
                    aria-label={isRu ? 'Редактировать привычку' : 'Edit habit'}
                    className="flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-gray-200 bg-white px-2 py-2 text-xs font-semibold text-gray-900 shadow-sm hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-900 dark:text-white dark:hover:bg-gray-800 min-[380px]:gap-2 min-[380px]:rounded-2xl min-[380px]:px-3 min-[380px]:py-2.5 min-[380px]:text-sm"
                  >
                    <Pencil className="h-3.5 w-3.5 shrink-0 min-[380px]:h-4 min-[380px]:w-4" />
                    <span className="truncate">{isRu ? 'Редактировать' : 'Edit'}</span>
                  </button>
                ) : null}

                {onConfirmDeleteHabit ? (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    aria-label={isRu ? 'Удалить привычку' : 'Delete habit'}
                    className="flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-red-200 bg-white px-2 py-2 text-xs font-semibold text-red-600 shadow-sm hover:bg-red-50 dark:border-red-900/50 dark:bg-gray-900 dark:text-red-400 dark:hover:bg-red-950/30 min-[380px]:gap-2 min-[380px]:rounded-2xl min-[380px]:px-3 min-[380px]:py-2.5 min-[380px]:text-sm"
                  >
                    <Trash2 className="h-3.5 w-3.5 shrink-0 min-[380px]:h-4 min-[380px]:w-4" />
                    <span className="truncate">{isRu ? 'Удалить' : 'Delete'}</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      {sheetOpen ? (
        <div className="fixed inset-0 z-[10060] flex items-end justify-center bg-black/40 p-0">
          <div
            ref={sheetRef}
            className="w-full max-w-lg rounded-t-2xl border border-gray-200 bg-white p-3 shadow-2xl dark:border-gray-800 dark:bg-gray-900 min-[380px]:rounded-t-3xl min-[380px]:p-4"
          >
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-gray-200 dark:bg-gray-700" />
            <div className="text-sm font-semibold text-gray-900 dark:text-white min-[380px]:text-base">{isRu ? 'Привычки' : 'Habits'}</div>
            <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-400 min-[380px]:text-xs">{isRu ? 'Выберите привычку' : 'Pick a habit'}</div>
            <div className="mt-2 max-h-[45vh] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent dark:scrollbar-thumb-gray-600 dark:scrollbar-track-transparent min-[380px]:mt-3">
              {allHabits.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    onPickHabit(h);
                    setSheetOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left text-xs font-semibold text-gray-900 hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-gray-800 min-[380px]:px-3 min-[380px]:py-2.5 min-[380px]:text-sm"
                >
                  <span className="truncate">{h.title}</span>
                  {h.id === habit.id ? (
                    <span className="shrink-0 text-[10px] font-semibold text-blue-600 dark:text-blue-400 min-[380px]:text-xs">
                      {isRu ? 'текущая' : 'current'}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                onAddHabit();
              }}
              className="lifekpi-create-action mt-2 flex w-full items-center justify-center rounded-xl bg-slate-100 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 min-[380px]:mt-3 min-[380px]:rounded-2xl min-[380px]:py-2.5 min-[380px]:text-sm"
            >
              <span>{isRu ? 'Создать привычку' : 'Create habit'}</span>
            </button>
          </div>
        </div>
      ) : null}

      {showDeleteConfirm &&
        onConfirmDeleteHabit &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[10070] flex items-center justify-center bg-black/50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowDeleteConfirm(false);
            }}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              className="w-full max-w-md rounded-lg border-[0.5px] border-gray-200 bg-gray-50 shadow-2xl dark:border-gray-700 dark:bg-gray-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col space-y-3 p-4 text-center sm:text-left">
                <h2 className="text-base font-medium tracking-[0.01625rem] text-gray-900 dark:text-white sm:text-sm">
                  {isRu ? 'Удалить?' : 'Delete?'}
                </h2>
                <p className="text-sm leading-6 tracking-[0.00875rem] text-gray-600 dark:text-gray-400 sm:text-xs sm:leading-5">
                  {isRu
                    ? 'Привычка и весь её прогресс будут удалены без возможности восстановления.'
                    : 'This habit and its progress will be permanently removed.'}
                </p>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-gray-200 p-4 pt-4 dark:border-gray-700 sm:flex-row sm:justify-end sm:space-x-4 sm:gap-0">
                <button
                  type="button"
                  disabled={deleteBusy}
                  onClick={() => setShowDeleteConfirm(false)}
                  className="relative inline-flex h-10 min-h-10 w-full items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg bg-gray-100 px-4 text-base font-semibold leading-4 tracking-[0.00813rem] text-gray-700 shadow-sm outline-[0.5px] -outline-offset-1 outline-gray-300 transition-colors hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:pointer-events-none disabled:opacity-50 dark:bg-gray-700 dark:text-gray-300 dark:outline-gray-600 dark:hover:bg-gray-600 sm:h-8 sm:min-h-8 sm:w-auto sm:p-2 sm:px-[0.625rem] sm:text-sm"
                >
                  {isRu ? 'Отмена' : 'Cancel'}
                </button>
                <button
                  type="button"
                  disabled={deleteBusy}
                  onClick={async () => {
                    setDeleteBusy(true);
                    try {
                      await onConfirmDeleteHabit(habit.id);
                      setShowDeleteConfirm(false);
                    } catch {
                      /* родитель показал тост; окно остаётся открытым */
                    } finally {
                      setDeleteBusy(false);
                    }
                  }}
                  className="relative inline-flex h-10 min-h-10 w-full items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg bg-red-600 px-4 text-base font-semibold leading-4 tracking-[0.00813rem] text-white shadow-md transition-opacity hover:bg-red-700 disabled:pointer-events-none disabled:opacity-50 sm:h-8 sm:min-h-8 sm:w-auto sm:p-2 sm:px-[0.625rem] sm:text-sm"
                >
                  <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                  <span className="relative z-10">{isRu ? 'Удалить' : 'Delete'}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default HabitDetailMobileView;
