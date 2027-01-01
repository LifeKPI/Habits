'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import HabitStatsCard from './HabitStatsCard';
import HabitDetailMobileView from './HabitDetailMobileView';
import type { Habit } from '../../types/habit';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/language-context';
import { cn } from '../../utils/cn';

type HabitDetailsProps = {
  habit: Habit;
  onClose: () => void;
  allHabits?: Habit[];
  onPickHabit?: (h: Habit) => void;
  onAddHabit?: () => void;
  onEditHabit?: (h: Habit) => void;
  onToggleHabitDate?: (habitId: string, dateKey: string, shouldComplete: boolean) => void | Promise<void>;
  onConfirmDeleteHabit?: (habitId: string) => void | Promise<void>;
};

function HabitDetails({
  habit,
  onClose,
  allHabits = [],
  onPickHabit,
  onAddHabit,
  onEditHabit,
  onToggleHabitDate,
  onConfirmDeleteHabit,
}: HabitDetailsProps) {
  const { deviceType } = useDevice();
  const { language } = useLanguage();
  const isMobile = deviceType === 'mobile';
  const isRu = language === 'ru';

  const habitsForStrip = allHabits.length > 0 ? allHabits : [habit];
  const pick = onPickHabit ?? (() => {});
  const add = onAddHabit ?? (() => {});

  if (isMobile) {
    return (
      <div
        className={cn(
          'fixed left-0 top-0 z-[10050] m-0 flex min-w-0 flex-col overflow-hidden p-0',
          'bg-[var(--theme-bg)] text-[var(--theme-text)]'
        )}
        style={{ width: 'calc(100vw / 0.72)', height: 'calc(100dvh / 0.72)' }}
        role="dialog"
        aria-modal="true"
      >
        <HabitDetailMobileView
          habit={habit}
          allHabits={habitsForStrip}
          isRu={isRu}
          onClose={onClose}
          onPickHabit={pick}
          onAddHabit={add}
          onEditHabit={onEditHabit}
          onToggleHabitDate={onToggleHabitDate}
          onConfirmDeleteHabit={onConfirmDeleteHabit}
        />
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-900 dark:shadow-black/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 py-3 dark:border-gray-700 sm:gap-3 sm:px-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
            aria-label={isRu ? 'Назад' : 'Back'}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="min-w-0 flex-1 truncate text-base font-semibold text-gray-900 dark:text-white sm:text-lg">
            {habit.title}
          </h2>
        </div>
        <div className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800/80 min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <HabitStatsCard habit={habit} language={isRu ? 'ru' : 'en'} />
        </div>
      </div>
    </div>
  );
}

export default HabitDetails;
