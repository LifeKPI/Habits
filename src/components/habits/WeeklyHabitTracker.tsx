'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Calendar, Edit2, Trash2, Clock, BarChart2, GripVertical, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Habit } from '../../types/habit';
import { habitIcons } from '../../types/habit';
import { getLocalDateString, normalizeToLocalDateKey, parseLocalDateFromKey } from '../../utils/date';
import {
  isHabitCompletedForDate,
  calculateCurrentConsecutiveStreak,
  getCurrentStreakDisplay,
} from '../../utils/habitSchedule';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/language-context';
import { createConfettiEffect } from '../../utils/confetti';

/** Блик как у кнопки «Создать» в шапке (градиент + mix-blend) */
const COMPLETED_CELL_SHINE =
  'pointer-events-none absolute inset-0 z-0 bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light';

/** Локальные правки completionDates для мгновенного отклика интерфейса */
function applyCompletionOverrides(habit: Habit, byDate?: Record<string, boolean>): Habit {
  if (!byDate || Object.keys(byDate).length === 0) return habit;
  const dset = new Set<string>();
  for (const d of habit.completionDates || []) {
    dset.add(normalizeToLocalDateKey(d));
  }
  for (const [dk, want] of Object.entries(byDate)) {
    const k = normalizeToLocalDateKey(dk);
    if (want) dset.add(k);
    else dset.delete(k);
  }
  return { ...habit, completionDates: Array.from(dset).sort() };
}

type WeeklyHabitTrackerProps = {
  habits: Habit[];
  filterType: 'all' | 'good' | 'bad';
  onToggle: (habitId: string, dateKey: string, shouldComplete: boolean, numericValue?: number) => Promise<void>;
  /** null — создать новую привычку */
  onEdit?: (habit: Habit | null) => void;
  onDelete?: (habit: Habit) => void;
  onViewStats?: (habit: Habit) => void;
  onSaveAsTemplate?: (habit: Habit) => void;
  onReorder?: (orderedHabitIds: string[]) => Promise<void> | void;
  onCreateHabit?: () => void;
  /** Мобильный: открыть экран деталей при нажатии на карточку (шапка карточки) */
  onOpenHabitDetail?: (habit: Habit) => void;
  maskHabitTitle?: (title: string) => string;
};

function WeeklyHabitTracker({
  habits,
  filterType,
  onToggle,
  onEdit,
  onDelete,
  onViewStats,
  onSaveAsTemplate: _onSaveAsTemplate,
  onReorder,
  onCreateHabit,
  onOpenHabitDetail,
  maskHabitTitle,
}: WeeklyHabitTrackerProps) {
  const { deviceType } = useDevice();
  const { language } = useLanguage();
  const isMobile = deviceType === 'mobile';

  // Утилиты дат
  const getMonday = (date: Date) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day; // Monday as start
    d.setDate(d.getDate() + diff);
    return d;
  };

  const formatShortDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  };

  // Состояние недели и фильтр (persist)
  const [weekStartDate, setWeekStartDate] = useState<Date>(() => {
    try {
      const saved = localStorage.getItem('weeklyHabitWeekStart');
      if (saved) {
        const parsed = new Date(saved);
        if (!Number.isNaN(parsed.getTime())) {
          parsed.setHours(0, 0, 0, 0);
          return getMonday(parsed);
        }
      }
    } catch (error) {
      console.warn('Failed to load weekStart from localStorage:', error);
    }
    return getMonday(new Date());
  });

  /** Пока true — при наступлении новой календарной недели сдвигаем неделю на «эту»; false после «‹ неделя» */
  const followCurrentWeekRef = useRef(true);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [menuZIndex, setMenuZIndex] = useState(9999);
  const [numericModal, setNumericModal] = useState<{ habitId: string; dateKey: string; currentValue: number } | null>(null);
  const [numericInput, setNumericInput] = useState<string>('');
  const [completionOverride, setCompletionOverride] = useState<Record<string, Record<string, boolean>>>({});
  const [draggedHabitId, setDraggedHabitId] = useState<string | null>(null);
  const [dragOverHabitId, setDragOverHabitId] = useState<string | null>(null);

  useEffect(() => {
    setCompletionOverride((prev) => {
      if (!Object.keys(prev).length) return prev;
      const next: Record<string, Record<string, boolean>> = {};
      for (const [habitId, inner] of Object.entries(prev)) {
        const h = habits.find((x) => x.id === habitId);
        if (!h) continue;
        const remaining: Record<string, boolean> = {};
        for (const [dk, val] of Object.entries(inner)) {
          if (isHabitCompletedForDate(h, dk) !== val) {
            remaining[dk] = val;
          }
        }
        if (Object.keys(remaining).length) next[habitId] = remaining;
      }
      return Object.keys(next).length ? next : {};
    });
  }, [habits]);

  // После перезагрузки: если сохранённая неделя уже в прошлом — показываем текущую
  useEffect(() => {
    setWeekStartDate((prev) => {
      const thisMon = getMonday(new Date());
      const viewMon = getMonday(prev);
      if (thisMon.getTime() > viewMon.getTime()) {
        followCurrentWeekRef.current = true;
        return new Date(thisMon);
      }
      followCurrentWeekRef.current = viewMon.getTime() === thisMon.getTime();
      return prev;
    });
  }, []);

  // Пока пользователь не листал назад: при смене календарной недели (и в фоне вкладки) подтягиваем понедельник текущей недели
  useEffect(() => {
    const tick = () => {
      if (!followCurrentWeekRef.current) return;
      setWeekStartDate((prev) => {
        const thisMon = getMonday(new Date());
        const viewMon = getMonday(prev);
        if (thisMon.getTime() > viewMon.getTime()) return new Date(thisMon);
        return prev;
      });
    };
    tick();
    const id = window.setInterval(tick, 60_000);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Сохраняем выбранную неделю
  useEffect(() => {
    try {
      localStorage.setItem('weeklyHabitWeekStart', weekStartDate.toISOString());
    } catch (error) {
      console.warn('Failed to save weekStart to localStorage:', error);
    }
  }, [weekStartDate]);

  // Закрываем меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.habit-actions-menu') && !target.closest('.actions-menu-portal')) {
        setOpenMenuId(null);
      }
    };

    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openMenuId]);

  const handleMenuToggle = (e: React.MouseEvent, habitId: string) => {
    e.stopPropagation();
    const scale = Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 208;
    const menuHeight = 260;
    const offset = 8;
    const viewportWidth = window.innerWidth / scale;
    const viewportHeight = window.innerHeight / scale;
    const left = Math.max(offset, Math.min(viewportWidth - menuWidth - offset, rect.right / scale - menuWidth));
    const below = rect.bottom / scale + offset;
    const above = rect.top / scale - menuHeight - offset;
    const top = below + menuHeight <= viewportHeight ? below : Math.max(offset, above);
    setMenuPos({ top, left });
    setMenuZIndex(9999);
    setOpenMenuId(openMenuId === habitId ? null : habitId);
  };

  // Проверка статуса привычки
  const isHabitCompletedForToday = (habit: Habit): boolean => {
    const today = getLocalDateString(new Date());
    if (habit.frequency === 'weekly') return isWeeklyHabitCompletedForDate(habit, today);
    return isHabitCompletedForDate(habit, today);
  };

  const isHabitCompletedForYesterday = (habit: Habit): boolean => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getLocalDateString(yesterday);
    return isHabitCompletedForDate(habit, yesterdayKey);
  };

  const vibrateOnHabitToggle = () => {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    navigator.vibrate(18);
  };

  const weekKeysForDate = (dateKey: string): string[] => {
    const monday = getMonday(parseLocalDateFromKey(normalizeToLocalDateKey(dateKey)));
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return getLocalDateString(date);
    });
  };

  const isWeeklyHabitCompletedForDate = (habit: Habit, dateKey: string): boolean => {
    const weekSet = new Set(weekKeysForDate(dateKey));
    return (habit.completionDates || []).some((date) => weekSet.has(normalizeToLocalDateKey(date)));
  };

  // Проверка выполнения еженедельной привычки за текущую неделю
  const isWeeklyHabitCompletedForWeek = (habit: Habit): boolean => {
    if (habit.frequency !== 'weekly') return false;

    const weekKeys = weekDays.map((day) => day.dateKey);
    const weekSet = new Set(weekKeys);

    return (habit.completionDates || []).some((date) => weekSet.has(normalizeToLocalDateKey(date)));
  };

  // Получаем дни выбранной недели (понедельник - воскресенье)
  const weekDays = useMemo(() => {
    const monday = getMonday(weekStartDate);
    const days: { date: Date; label: string; dateKey: string }[] = [];
    const dayLabels = language === 'ru'
      ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      days.push({
        date,
        label: dayLabels[i],
        dateKey: getLocalDateString(date),
      });
    }

    return days;
  }, [weekStartDate, language]);

  const weekRange = (() => {
    const first = weekDays[0].date;
    const last = weekDays[6].date;
    const locale = language === 'ru' ? 'ru-RU' : 'en-US';
    const sameMonth = first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear();
    const start = new Intl.DateTimeFormat(locale, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short', ...(first.getFullYear() !== last.getFullYear() ? { year: 'numeric' } : {}) }).format(first);
    const end = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(last);
    return `${start} – ${end}`;
  })();
  const isCurrentWeek = getMonday(weekStartDate).getTime() === getMonday(new Date()).getTime();

  const goPrevWeek = () => {
    followCurrentWeekRef.current = false;
    const prev = new Date(weekStartDate);
    prev.setDate(prev.getDate() - 7);
    prev.setHours(0, 0, 0, 0);
    setWeekStartDate(prev);
  };

  const goNextWeek = () => {
    setWeekStartDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 7);
      next.setHours(0, 0, 0, 0);
      const nextMon = getMonday(next);
      const thisMon = getMonday(new Date());
      followCurrentWeekRef.current = nextMon.getTime() >= thisMon.getTime();
      return next;
    });
  };

  const goCurrentWeek = () => {
    followCurrentWeekRef.current = true;
    setWeekStartDate(getMonday(new Date()));
  };

  // Фильтруем привычки по типу (ежедневные и еженедельные)
  const dailyHabits = useMemo(() => {
    let filtered = habits.filter(h => h.frequency === 'daily' || h.frequency === 'weekly' || !h.frequency);

    if (filterType === 'good') {
      filtered = filtered.filter(h => h.type !== 'bad');
    } else if (filterType === 'bad') {
      filtered = filtered.filter(h => h.type === 'bad');
    }

    // При наличии пользовательского порядка используем его, иначе fallback по дате создания
    return [...filtered].sort((a, b) => {
      const aOrder = typeof a.sortOrder === 'number' ? a.sortOrder : Number.POSITIVE_INFINITY;
      const bOrder = typeof b.sortOrder === 'number' ? b.sortOrder : Number.POSITIVE_INFINITY;
      if (aOrder !== bOrder) return aOrder - bOrder;
      const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (bDate !== aDate) return bDate - aDate;
      return (a.title || '').localeCompare(b.title || '');
    });
  }, [habits, filterType]);

  const isDesktopReorderEnabled = !isMobile && filterType === 'all' && typeof onReorder === 'function';

  const persistReorder = async (sourceId: string, targetId: string) => {
    if (!onReorder || sourceId === targetId) return;
    const currentIds = dailyHabits.map((h) => h.id);
    const fromIndex = currentIds.indexOf(sourceId);
    const toIndex = currentIds.indexOf(targetId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

    const nextIds = [...currentIds];
    const [moved] = nextIds.splice(fromIndex, 1);
    nextIds.splice(toIndex, 0, moved);
    await onReorder(nextIds);
  };

  // Обновляем цвета строк при изменении темы
  useEffect(() => {
    const updateRowColors = () => {
      const isDark = document.documentElement.classList.contains('dark');
      const rows = document.querySelectorAll('.habit-row');
      rows.forEach((row) => {
        const habitColor = row.getAttribute('data-habit-color');
        if (habitColor && habitColor.trim() !== '') {
          const hexToRgba = (hex: string, alpha: number) => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
          };
          const backgroundColor = hexToRgba(habitColor, isDark ? 0.15 : 0.1);
          (row as HTMLElement).style.backgroundColor = backgroundColor;
        } else {
          // Clear background for rows without custom color
          (row as HTMLElement).style.backgroundColor = '';
        }
      });
    };

    // Initial update
    updateRowColors();

    // Watch for theme changes
    const observer = new MutationObserver(updateRowColors);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => observer.disconnect();
  }, [dailyHabits]);

  const handleToggle = async (habitId: string, dateKey: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;
    const effectiveNow = applyCompletionOverrides(habit, completionOverride[habitId]);

    // Для еженедельных привычек обрабатываем по-другому
    if (habit.frequency === 'weekly') {
      const isCompleted = isWeeklyHabitCompletedForDate(effectiveNow, dateKey);
      const weekKeys = weekKeysForDate(dateKey);
      const today = getLocalDateString(new Date());
      const targetDate = weekKeys.includes(today) ? today : dateKey;
      if (habit.isNumeric && !isCompleted) {
        const currentValue = habit.numericCompletionData?.[targetDate] || 0;
        setNumericModal({ habitId, dateKey: targetDate, currentValue });
        setNumericInput(currentValue > 0 ? currentValue.toString() : '');
        return;
      }
      vibrateOnHabitToggle();
      const patch: Record<string, boolean> = isCompleted
        ? Object.fromEntries(effectiveNow.completionDates
          .map(normalizeToLocalDateKey)
          .filter((key) => weekKeys.includes(key))
          .map((key) => [key, false]))
        : { [targetDate]: true };
      setCompletionOverride((prev) => ({ ...prev, [habitId]: { ...prev[habitId], ...patch } }));

      try {
        if (isCompleted) {
          for (const raw of effectiveNow.completionDates) {
            if (weekKeys.includes(normalizeToLocalDateKey(raw))) {
              await onToggle(habitId, raw, false);
            }
          }
        } else {
          await onToggle(habitId, targetDate, true);
          createConfettiEffect(habit.color?.trim() || undefined);
        }
      } catch {
        setCompletionOverride((prev) => {
          const { [habitId]: _, ...rest } = prev;
          return rest;
        });
      }
      return;
    }

    const isCompleted = isHabitCompletedForDate(effectiveNow, dateKey);

    // Для числовых привычек открываем модальное окно
    if (habit.isNumeric && !isCompleted) {
      const canon = normalizeToLocalDateKey(dateKey);
      const rawKey =
        Object.keys(habit.numericCompletionData || {}).find((k) => normalizeToLocalDateKey(k) === canon) ?? dateKey;
      const currentValue = habit.numericCompletionData?.[rawKey] || habit.numericCompletionData?.[dateKey] || 0;
      setNumericModal({ habitId, dateKey, currentValue });
      setNumericInput(currentValue > 0 ? currentValue.toString() : '');
      return;
    }

    const shouldComplete = !isCompleted;
    vibrateOnHabitToggle();
    setCompletionOverride((prev) => ({
      ...prev,
      [habitId]: { ...(prev[habitId] || {}), [dateKey]: shouldComplete },
    }));
    try {
      await onToggle(habitId, dateKey, shouldComplete);
      if (shouldComplete) {
        createConfettiEffect(habit.color?.trim() || undefined);
      }
    } catch {
      setCompletionOverride((prev) => {
        const inner = { ...(prev[habitId] || {}) };
        delete inner[dateKey];
        const next = { ...prev };
        if (Object.keys(inner).length === 0) delete next[habitId];
        else next[habitId] = inner;
        return next;
      });
    }
  };

  const handleNumericSave = async () => {
    if (!numericModal) return;
    const value = Number(numericInput) || 0;
    const shouldComplete = value > 0;
    const { habitId, dateKey } = numericModal;
    if (shouldComplete) {
      vibrateOnHabitToggle();
    }
    setCompletionOverride((prev) => ({
      ...prev,
      [habitId]: { ...(prev[habitId] || {}), [dateKey]: shouldComplete },
    }));
    try {
      await onToggle(habitId, dateKey, shouldComplete, value);
      if (shouldComplete) {
        const habit = habits.find((item) => item.id === habitId);
        createConfettiEffect(habit?.color?.trim() || undefined);
      }
    } catch {
      setCompletionOverride((prev) => {
        const inner = { ...(prev[habitId] || {}) };
        delete inner[dateKey];
        const next = { ...prev };
        if (Object.keys(inner).length === 0) delete next[habitId];
        else next[habitId] = inner;
        return next;
      });
    }

    setNumericModal(null);
    setNumericInput('');
  };

  // Empty state with filter context
  if (dailyHabits.length === 0) {
    const emptyTitles = {
      all: 'Нет привычек для отслеживания',
      good: 'У вас нет полезных привычек',
      bad: 'У вас нет плохих привычек',
    };

    const emptyMessages = {
      all: 'Давайте добавим первую привычку и начнем отслеживать прогресс!',
      good: 'Добавьте полезную привычку, чтобы стать лучше каждый день',
      bad: 'Отслеживайте плохие привычки, чтобы избавиться от них',
    };

    if (isMobile) {
      return (
        <div className="habit-tracker flex min-h-[420px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#4169FF] dark:bg-blue-950/40">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{emptyTitles[filterType]}</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">{emptyMessages[filterType]}</p>
          {onCreateHabit && (
            <button type="button" onClick={onCreateHabit} className="lifekpi-create-action mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-slate-100 px-5 text-base font-semibold text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
              {language === 'ru' ? 'Создать привычку' : 'Create Habit'}
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="habit-tracker space-y-4">
        <div className="min-h-[380px] rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          {/* Header */}
          <div className={`mb-6 flex items-center ${isMobile ? 'flex-col gap-3' : 'justify-between'}`}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goCurrentWeek}
                className={`habit-tracker-empty-title font-semibold text-gray-900 dark:text-white transition-colors hover:text-blue-600 dark:hover:text-blue-400 ${isMobile ? 'text-base' : 'text-xl'}`}
                title={language === 'ru' ? 'Перейти к текущей неделе' : 'Go to current week'}
              >
                Еженедельный трекинг
              </button>
            </div>
            {!isMobile && onCreateHabit && (
              <button
                type="button"
                onClick={onCreateHabit}
                className="lifekpi-create-action flex shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-[19px] font-medium text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 min-h-14"
                title={language === 'ru' ? 'Создать новую привычку (Ctrl+Alt+N)' : 'Create new habit (Ctrl+Alt+N)'}
              >
                <span>{language === 'ru' ? 'Создать привычку' : 'Create Habit'}</span>
              </button>
            )}
          </div>

          <div className="mb-5 mt-10 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#4169FF] dark:bg-blue-950/40">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
          </div>

          <h3 className="mb-2 text-center text-xl font-semibold text-slate-900 dark:text-white">
            {emptyTitles[filterType]}
          </h3>

          <div className="mx-auto max-w-md text-center text-base leading-relaxed text-slate-500 dark:text-slate-400">
            {emptyMessages[filterType]}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="habit-tracker grid grid-cols-1 gap-4 md:gap-6">
      {isMobile ? (
        // Mobile: те же цвета и паттерны, что и в десктопной таблице
        <div className="habit-tracker-mobile space-y-4">
          <div className="habit-tracker-mobile-header flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{language === 'ru' ? 'Еженедельный трекинг' : 'Weekly tracking'}</h2>
            {onCreateHabit && <button type="button" onClick={onCreateHabit} className="lifekpi-create-action inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">{language === 'ru' ? 'Создать' : 'Create'}</button>}
          </div>
          <div className="habit-tracker-week-nav flex items-center justify-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button type="button" onClick={goPrevWeek} aria-label={language === 'ru' ? 'Предыдущая неделя' : 'Previous week'} className="habit-tracker-week-arrow flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"><ChevronLeft className="h-5 w-5" /></button>
            <span aria-live="polite" className="habit-tracker-week-label flex-1 text-center text-sm font-medium text-slate-700 dark:text-slate-200">{weekRange}</span>
            <button type="button" onClick={goNextWeek} aria-label={language === 'ru' ? 'Следующая неделя' : 'Next week'} className="habit-tracker-week-arrow flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"><ChevronRight className="h-5 w-5" /></button>
            {!isCurrentWeek && <button type="button" onClick={goCurrentWeek} className="habit-tracker-current-week rounded-lg px-2 py-1 text-sm font-medium text-blue-600 dark:text-blue-300">{language === 'ru' ? 'Эта неделя' : 'This week'}</button>}
          </div>
          {dailyHabits.map((habit) => {
            const effectiveHabit = applyCompletionOverrides(habit, completionOverride[habit.id]);
            const hasCustomColor = habit.color && habit.color.trim() !== '';
            const habitColor = habit.color || '';
            const CategoryIcon = habitIcons[habit.category as keyof typeof habitIcons] || habitIcons.Общее;
            const currentStreak = calculateCurrentConsecutiveStreak(effectiveHabit);

            const habitHeader = (
              <div className="flex min-w-0 flex-1 items-start gap-2 min-[400px]:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 min-[420px]:h-10 min-[420px]:w-10">
                  <CategoryIcon className="h-[18px] w-[18px] text-gray-700 dark:text-gray-300 min-[420px]:h-5 min-[420px]:w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-col items-stretch gap-1 min-[360px]:flex-row min-[360px]:flex-wrap min-[360px]:items-start min-[360px]:gap-x-2 min-[360px]:gap-y-1">
                    <h3 className="w-full min-w-0 max-w-full text-base font-semibold leading-snug text-gray-900 dark:text-white min-[360px]:w-auto min-[360px]:flex-1 min-[360px]:basis-0 min-[400px]:text-lg">
                      <span className="block min-w-0 w-full break-words line-clamp-2 min-[360px]:w-auto min-[480px]:line-clamp-1 min-[480px]:break-normal">
                        {maskHabitTitle ? maskHabitTitle(habit.title) : habit.title}
                      </span>
                    </h3>
                    {habit.frequency === 'weekly' && (
                      <span className="inline-flex shrink-0 items-center self-start rounded-md bg-violet-100/90 px-1 py-0.5 text-[9px] font-semibold uppercase leading-none tracking-wide text-violet-700 min-[380px]:px-1.5 min-[380px]:text-[10px] dark:bg-violet-900/35 dark:text-violet-300">
                        {language === 'ru' ? 'Еженедельная' : 'Weekly'}
                      </span>
                    )}
                  </div>
                  {currentStreak > 0 && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-gray-500 dark:text-gray-400 min-[380px]:text-sm min-[380px]:line-clamp-1">
                      {getCurrentStreakDisplay(effectiveHabit, language === 'ru' ? 'ru' : 'en')}
                    </p>
                  )}
                </div>
              </div>
            );

            return (
              <div
                key={habit.id}
                className="habit-tracker-mobile-row min-w-0 rounded-xl border-[0.5px] border-gray-200 bg-white p-3 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-5"
              >
                {isMobile && onOpenHabitDetail ? (
                  <button
                    type="button"
                    onClick={() => onOpenHabitDetail(effectiveHabit)}
                    className="mb-3 flex min-w-0 w-full items-start justify-between gap-2 rounded-xl text-left outline-none ring-blue-500/40 transition-colors hover:bg-gray-50/80 focus-visible:ring-2 active:bg-gray-100/90 sm:mb-4 sm:gap-3 dark:hover:bg-gray-900/60 dark:active:bg-gray-900"
                  >
                    {habitHeader}
                    <span className="shrink-0 self-center text-sm font-medium text-blue-600 dark:text-blue-400">{language === 'ru' ? 'Подробнее' : 'Details'}</span>
                  </button>
                ) : (
                  <div className="mb-3 flex min-w-0 w-full items-start justify-between gap-2 sm:mb-4 sm:gap-3">
                    {habitHeader}
                  </div>
                )}

                <div className="habit-tracker-mobile-day-labels grid w-full min-w-0 grid-cols-7 gap-1 pb-1.5 sm:gap-1.5">
                  {weekDays.map((day) => (
                    <div key={`${day.dateKey}-label`} className="flex min-w-0 justify-center">
                      <span className="max-w-full truncate text-center text-xs font-medium uppercase leading-tight tracking-tight text-gray-500 dark:text-gray-400">
                        {day.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="habit-tracker-mobile-days grid w-full min-w-0 grid-cols-7 gap-1 sm:gap-1.5">
                  {weekDays.map((day) => {
                    const isCompleted = habit.frequency === 'weekly'
                      ? isWeeklyHabitCompletedForWeek(effectiveHabit)
                      : isHabitCompletedForDate(effectiveHabit, day.dateKey);
                    const isToday = day.dateKey === getLocalDateString(new Date());
                    const nd = habit.numericCompletionData || {};
                    const numericValue = habit.isNumeric
                      ? (nd[day.dateKey] ??
                          nd[normalizeToLocalDateKey(day.dateKey)] ??
                          Object.entries(nd).find(([k]) => normalizeToLocalDateKey(k) === day.dateKey)?.[1] ??
                          0)
                      : 0;

                    return (
                      <button
                        key={day.dateKey}
                        type="button"
                        onClick={() => handleToggle(habit.id, day.dateKey)}
                        aria-label={habit.frequency === 'weekly'
                          ? `${isCompleted ? (language === 'ru' ? 'Снять отметку за неделю' : 'Unmark week') : (language === 'ru' ? 'Отметить неделю' : 'Mark week')} — ${habit.title}, ${weekRange}`
                          : `${isCompleted ? (language === 'ru' ? 'Снять отметку' : 'Unmark') : (language === 'ru' ? 'Отметить' : 'Mark')} — ${habit.title}, ${day.label} ${formatShortDate(day.date)}`}
                        className={`flex aspect-square w-full min-h-0 min-w-0 max-w-full items-center justify-center rounded-md border-2 p-0.5 text-[10px] font-bold leading-none transition-all duration-200 active:scale-[0.97] min-[360px]:rounded-lg min-[360px]:text-xs sm:text-sm ${
                          isCompleted ? 'relative overflow-hidden' : ''
                        } ${
                          isCompleted
                            ? hasCustomColor
                              ? 'text-white'
                              : 'bg-blue-500 border-blue-500 text-white'
                            : isToday
                              ? hasCustomColor
                                ? 'bg-gray-50 dark:bg-gray-900 border-gray-300 dark:border-gray-600'
                                : 'bg-gray-50 dark:bg-gray-900 border-blue-500 dark:border-blue-500 text-gray-900 dark:text-white'
                              : 'bg-gray-50 dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                        }`}
                        style={
                          isCompleted && hasCustomColor
                            ? { backgroundColor: habitColor, borderColor: habitColor }
                            : isToday && hasCustomColor && !isCompleted
                              ? { borderColor: habitColor }
                              : undefined
                        }
                      >
                        {isCompleted && (
                          <div
                            className={`${COMPLETED_CELL_SHINE} rounded-md min-[360px]:rounded-lg`}
                            aria-hidden
                          />
                        )}
                        {isCompleted && habit.isNumeric && numericValue > 0 ? (
                          <span className="relative z-10 max-w-full truncate px-px text-[9px] font-bold min-[360px]:text-[10px] sm:text-xs">
                            {numericValue}
                          </span>
                        ) : isCompleted && !habit.isNumeric ? (
                          <Check className="relative z-10 h-3 w-3 min-[380px]:h-4 min-[380px]:w-4" strokeWidth={2.5} />
                        ) : (
                          <span className="tabular-nums">{day.date.getDate()}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Desktop/tablet design - original layout
        <div className="order-1">
          <div>
            {/* Main container */}
            <div className="mx-auto max-w-[330px] overflow-clip rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:max-w-none">
            {/* Header */}
            <div className="habit-tracker-header px-4 py-4 md:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div className="flex min-w-0 items-center justify-between gap-2 sm:gap-3">
                <div className="habit-tracker-heading-group flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                  <h2 className="text-xl font-medium text-gray-800 dark:text-gray-200">{language === 'ru' ? 'Еженедельный трекинг' : 'Weekly tracking'}</h2>
                </div>
                {onCreateHabit && (
                  <button
                    type="button"
                    onClick={onCreateHabit}
                    className="lifekpi-create-action flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-slate-100 px-5 py-3 text-base font-medium text-slate-700 transition-colors hover:bg-[#4169FF] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    title={language === 'ru' ? 'Создать новую привычку (Ctrl+Alt+N)' : 'Create new habit (Ctrl+Alt+N)'}
                  >
                    <span>{language === 'ru' ? 'Создать привычку' : 'Create Habit'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Habits list */}
            <div>
                <div className="habit-tracker-column-heading border-b border-slate-200 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  <div className="habit-tracker-column-navigation">
                    <div className="habit-tracker-week-nav flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
                      <button type="button" onClick={goPrevWeek} className="habit-tracker-week-arrow inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:bg-slate-700" aria-label={language === 'ru' ? 'Предыдущая неделя' : 'Previous week'}><ChevronLeft className="h-5 w-5" /></button>
                      <span aria-live="polite" className="habit-tracker-week-label whitespace-nowrap px-1 text-center text-base font-medium text-slate-700 dark:text-slate-200">{weekRange}</span>
                      <button type="button" onClick={goNextWeek} className="habit-tracker-week-arrow inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:bg-slate-700" aria-label={language === 'ru' ? 'Следующая неделя' : 'Next week'}><ChevronRight className="h-5 w-5" /></button>
                    </div>
                    {!isCurrentWeek && <button type="button" onClick={goCurrentWeek} className="habit-tracker-current-week rounded-lg px-2 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-blue-300 dark:hover:bg-slate-800">{language === 'ru' ? 'Эта неделя' : 'This week'}</button>}
                  </div>
                  {dailyHabits.some((habit) => habit.frequency !== 'weekly') && <div className="habit-tracker-column-days" aria-hidden="true">
                    {weekDays.map((day) => <span key={day.dateKey}>{day.label}</span>)}
                  </div>}
                </div>
              {dailyHabits.map((habit) => {
                const effectiveHabit = applyCompletionOverrides(habit, completionOverride[habit.id]);
                // Only apply color if habit has a custom color
                const hasCustomColor = habit.color && habit.color.trim() !== '';
                const habitColor = habit.color || '';

                const currentStreak = calculateCurrentConsecutiveStreak(effectiveHabit);
                const streakDisplay = getCurrentStreakDisplay(effectiveHabit, language === 'ru' ? 'ru' : 'en');
                return (
                  <div
                    key={habit.id}
                    draggable={isDesktopReorderEnabled}
                    onDragStart={() => {
                      if (!isDesktopReorderEnabled) return;
                      setDraggedHabitId(habit.id);
                    }}
                    onDragOver={(e) => {
                      if (!isDesktopReorderEnabled || !draggedHabitId || draggedHabitId === habit.id) return;
                      e.preventDefault();
                      setDragOverHabitId(habit.id);
                    }}
                    onDrop={async (e) => {
                      if (!isDesktopReorderEnabled || !draggedHabitId) return;
                      e.preventDefault();
                      const sourceId = draggedHabitId;
                      setDraggedHabitId(null);
                      setDragOverHabitId(null);
                      await persistReorder(sourceId, habit.id);
                    }}
                    onDragEnd={() => {
                      setDraggedHabitId(null);
                      setDragOverHabitId(null);
                    }}
                    onClick={(e) => {
                      // Не открываем меню при клике на чекбоксы или другие интерактивные элементы
                      const target = e.target as HTMLElement;
                      if (target.closest('button')) {
                        return;
                      }
                      handleMenuToggle(e, habit.id);
                    }}
                    className={`habit-tracker-row px-4 md:px-6 py-4 border-b border-gray-200 dark:border-gray-700 last:border-b-0 relative cursor-pointer transition-colors ${
                      isDesktopReorderEnabled ? 'cursor-move' : ''
                    } ${
                      dragOverHabitId === habit.id && draggedHabitId !== habit.id
                        ? 'bg-blue-50/70 dark:bg-blue-900/20'
                        : ''
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
                      <div className="flex items-start space-x-2 sm:space-x-2.5 pr-8 md:pr-10 flex-1 min-w-0">
                        {isDesktopReorderEnabled && (
                          <span
                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-gray-400 dark:text-gray-500"
                            title="Перетащите для изменения порядка"
                            aria-hidden
                          >
                            <GripVertical className="h-4 w-4" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
                              {maskHabitTitle ? maskHabitTitle(habit.title) : habit.title}
                            </h3>
                            <button type="button" onClick={(event) => handleMenuToggle(event, habit.id)} aria-expanded={openMenuId === habit.id} aria-label={`${language === 'ru' ? 'Действия для привычки' : 'Actions for habit'} ${habit.title}`} className="habit-actions-menu inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">
                              {language === 'ru' ? 'Действия' : 'Actions'} <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          {openMenuId === habit.id
                            ? createPortal(
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                transition={{ duration: 0.15 }}
                                role="menu"
                                className="fixed w-52 bg-white dark:bg-gray-800 rounded-xl shadow-lg shadow-black/5 dark:shadow-black/25 border border-gray-200 dark:border-gray-700 overflow-hidden actions-menu-portal"
                                style={{ top: menuPos.top, left: menuPos.left, zIndex: menuZIndex }}
                              >
                                <div className="py-1.5">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        void handleToggle(habit.id, getLocalDateString());
                                        setOpenMenuId(null);
                                      }}
                                      className="w-full px-4 py-2.5 text-left text-sm text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 flex items-center gap-2.5 transition-colors"
                                    >
                                      <CheckCircle2 className="w-4 h-4" />
                                      {habit.frequency === 'weekly'
                                        ? (isHabitCompletedForToday(habit)
                                          ? (language === 'ru' ? 'Снять отметку за эту неделю' : 'Unmark this week')
                                          : (language === 'ru' ? 'Отметить эту неделю' : 'Mark this week'))
                                        : (isHabitCompletedForToday(habit)
                                          ? (language === 'ru' ? 'Снять отметку за сегодня' : 'Unmark today')
                                          : (language === 'ru' ? 'Отметить сегодня' : 'Mark today'))}
                                    </button>
                                  {habit.frequency === 'daily' && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const yesterday = new Date();
                                        yesterday.setDate(yesterday.getDate() - 1);
                                        void handleToggle(habit.id, getLocalDateString(yesterday));
                                        setOpenMenuId(null);
                                      }}
                                      className="w-full px-4 py-2.5 text-left text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 flex items-center gap-2.5 transition-colors"
                                    >
                                      <Calendar className="w-4 h-4" />
                                      {isHabitCompletedForYesterday(habit)
                                        ? (language === 'ru' ? 'Снять за вчера' : 'Unmark yesterday')
                                        : (language === 'ru' ? 'Отметить за вчера' : 'Mark yesterday')}
                                    </button>
                                  )}
                                  {onViewStats && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onViewStats(habit);
                                        setOpenMenuId(null);
                                      }}
                                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-violet-600 transition-colors hover:bg-violet-50 dark:text-violet-400 dark:hover:bg-violet-900/20"
                                    >
                                      <BarChart2 className="h-4 w-4 shrink-0" />
                                      {language === 'ru' ? 'Аналитика' : 'Analytics'}
                                    </button>
                                  )}
                                  {onEdit && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onEdit(habit);
                                        setOpenMenuId(null);
                                      }}
                                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-center gap-2.5 transition-colors"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                      {language === 'ru' ? 'Редактировать' : 'Edit'}
                                    </button>
                                  )}
                                  {onDelete && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(habit);
                                        setOpenMenuId(null);
                                      }}
                                      className="w-full px-4 py-2.5 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2.5 transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                      {language === 'ru' ? 'Удалить' : 'Delete'}
                                    </button>
                                  )}
                                </div>
                              </motion.div>,
                              document.body
                            )
                            : null}
                          {(habit.timeOfDay || currentStreak > 0) && (
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                              {habit.timeOfDay && (
                                <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                                  <Clock className="w-3 h-3 mr-1 shrink-0" />
                                  {habit.timeOfDay}
                                </div>
                              )}
                              {currentStreak > 0 && (
                                <span className="text-sm font-medium text-blue-500 dark:text-blue-400">
                                  {streakDisplay}
                                </span>
                              )}
                            </div>
                          )}
                          {habit.description && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 line-clamp-1">
                              {habit.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="habit-tracker-days flex items-center gap-1.5 sm:gap-2 sm:shrink-0">
                        <div className="habit-tracker-days-inner flex items-center gap-1.5 sm:gap-2">
                          {habit.frequency === 'weekly' ? (
                            // Для еженедельных привычек показываем один чекбокс на неделю
                            (() => {
                              const isCompleted = isWeeklyHabitCompletedForWeek(effectiveHabit);
                              const monday = getMonday(weekStartDate);
                              const sunday = new Date(monday);
                              sunday.setDate(monday.getDate() + 6);
                              const weekLabel = `${formatShortDate(monday)} - ${formatShortDate(sunday)}`;

                              return (
                                <div className="flex items-center">
                                  <button
                                    onClick={() => handleToggle(habit.id, weekDays[0].dateKey)}
                                    className={`habit-tracker-weekly-button group relative flex h-12 w-[328px] max-w-full items-center rounded-xl border px-3 py-1.5 transition-all duration-200 active:scale-[0.99] ${
                                      isCompleted
                                        ? hasCustomColor
                                          ? 'text-white'
                                          : 'border-blue-500 bg-blue-500 text-white'
                                        : 'border-gray-300 bg-gray-50 text-gray-700 hover:border-blue-400 dark:border-gray-600 dark:bg-gray-800/80 dark:text-gray-200 dark:hover:border-blue-500'
                                    }`}
                                    style={
                                      isCompleted && hasCustomColor
                                        ? { backgroundColor: habitColor, borderColor: habitColor }
                                        : undefined
                                    }
                                    title={`${isCompleted ? 'Снять отметку' : 'Отметить'} за неделю ${weekLabel}`}
                                  >
                                    {isCompleted && <div className={`${COMPLETED_CELL_SHINE} rounded-xl`} aria-hidden />}
                                    <div className="relative z-10 flex w-full items-center justify-between gap-3">
                                      <div className="min-w-0 text-left">
                                        <div className="truncate text-xs sm:text-sm font-semibold uppercase tracking-wide">
                                          {`${language === 'ru' ? 'Неделя' : 'Week'} ${weekLabel}`}
                                        </div>
                                      </div>
                                      <div
                                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                          isCompleted
                                            ? 'border-white/60 bg-white/20 text-white'
                                            : 'border-gray-300 bg-white text-gray-500 group-hover:border-blue-400 dark:border-gray-500 dark:bg-gray-700 dark:text-gray-300'
                                        }`}
                                      >
                                        {isCompleted ? (
                                          <Check className="h-3.5 w-3.5" />
                                        ) : (
                                          <span className="h-2 w-2 rounded-full bg-current opacity-70" />
                                        )}
                                      </div>
                                    </div>
                                  </button>
                                </div>
                              );
                            })()
                          ) : (
                            // Для ежедневных привычек показываем 7 чекбоксов
                            weekDays.map((day) => {
                              const isCompleted = isHabitCompletedForDate(effectiveHabit, day.dateKey);
                              const isToday = day.dateKey === getLocalDateString(new Date());
                              const nd = habit.numericCompletionData || {};
                              const numericValue = habit.isNumeric
                                ? (nd[day.dateKey] ??
                                    nd[normalizeToLocalDateKey(day.dateKey)] ??
                                    Object.entries(nd).find(([k]) => normalizeToLocalDateKey(k) === day.dateKey)?.[1] ??
                                    0)
                                : 0;

                              return (
                                <div key={day.dateKey} className="habit-tracker-day flex flex-col items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleToggle(habit.id, day.dateKey)}
                                    aria-label={`${isCompleted ? (language === 'ru' ? 'Снять отметку' : 'Unmark') : (language === 'ru' ? 'Отметить' : 'Mark')} — ${habit.title}, ${day.label} ${formatShortDate(day.date)}`}
                                    className={`habit-tracker-day-button w-12 h-12 rounded-lg border-2 flex items-center justify-center transition-all duration-200 text-xs active:scale-[0.97] ${
                                      isCompleted ? 'relative overflow-hidden' : ''
                                    } ${
                                      isCompleted
                                        ? hasCustomColor
                                          ? 'text-white'
                                          : 'bg-blue-500 border-blue-500 text-white'
                                        : isToday
                                          ? hasCustomColor
                                            ? 'bg-gray-50 dark:bg-gray-800/80'
                                            : 'bg-gray-50 dark:bg-gray-800/80 border-blue-500 dark:border-blue-500 hover:border-blue-600 dark:hover:border-blue-400'
                                          : 'bg-gray-50 dark:bg-gray-800/80 border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
                                    }`}
                                    style={isCompleted && hasCustomColor ? {
                                      backgroundColor: habitColor,
                                      borderColor: habitColor,
                                    } : isToday && hasCustomColor ? {
                                      borderColor: habitColor,
                                    } : {}}
                                    title={`${isCompleted ? 'Снять отметку' : 'Отметить'} - ${day.label} ${formatShortDate(day.date)}`}
                                  >
                                    {isCompleted && (
                                      <div className={`${COMPLETED_CELL_SHINE} rounded-md`} aria-hidden />
                                    )}
                                    {isCompleted && !habit.isNumeric && (
                                      <Check className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    )}
                                    {isCompleted && habit.isNumeric && numericValue > 0 && (
                                      <span className="relative z-10 font-bold text-[10px] sm:text-xs">{numericValue}</span>
                                    )}
                                    {!isCompleted && (
                                      <span className="tabular-nums text-sm font-semibold text-gray-500 dark:text-gray-400">
                                        {day.date.getDate()}
                                      </span>
                                    )}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Modal for numeric values */}
      {numericModal
        ? (() => {
          const nm = numericModal;
          const habit = habits.find(h => h.id === nm.habitId);
          if (!habit) return null;

          return createPortal(
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[10000] p-4"
              onClick={() => setNumericModal(null)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-gray-200 dark:border-gray-700 p-6 max-w-sm w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  Введите значение
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {habit.title} - {habit.numericUnit}
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Значение
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={numericInput}
                      onChange={(e) => setNumericInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleNumericSave();
                        }
                      }}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 text-lg font-semibold"
                      autoFocus
                    />
                    {habit.numericTarget && habit.numericTarget > 0 && (
                      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Цель: {habit.numericTarget} {habit.numericUnit}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setNumericModal(null)}
                      className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleNumericSave}
                      className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
                    >
                      Сохранить
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>,
            document.body
          );
        })()
        : null}
    </div>
    </>
  );
}

export default WeeklyHabitTracker;
