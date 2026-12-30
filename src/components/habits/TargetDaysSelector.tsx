'use client';

import { useMemo } from 'react';

type TargetDaysSelectorProps = {
  value: number;
  onChange: (value: number) => void;
  className?: string;
  language?: 'ru' | 'en';
};

const OPTIONS_RU = [
  { value: 7, label: '7 дней', description: 'Быстрый старт' },
  { value: 15, label: '15 дней', description: 'Первичная адаптация' },
  { value: 30, label: '30 дней', description: 'Популярный челлендж' },
  { value: 60, label: '60 дней', description: 'Стабильная привычка' },
  { value: 120, label: '120 дней', description: 'Долгосрочная цель' },
  { value: 365, label: '365 дней', description: 'Годовая цель' },
] as const;

const OPTIONS_EN = [
  { value: 7, label: '7 days', description: 'Quick start' },
  { value: 15, label: '15 days', description: 'Initial adaptation' },
  { value: 30, label: '30 days', description: 'Popular challenge' },
  { value: 60, label: '60 days', description: 'Stable habit' },
  { value: 120, label: '120 days', description: 'Long-term goal' },
  { value: 365, label: '365 days', description: 'Year goal' },
] as const;

const TargetDaysSelector = ({
  value,
  onChange,
  className = '',
  language = 'ru',
}: TargetDaysSelectorProps) => {
  const options = useMemo(
    () => (language === 'en' ? [...OPTIONS_EN] : [...OPTIONS_RU]),
    [language]
  );

  return (
    <div className={`target-days-selector ${className}`}>
      {!options.some((option) => option.value === value) && (
        <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">
          {language === 'ru' ? `Текущая цель: ${value} дн.` : `Current goal: ${value} days`}
        </p>
      )}
      <div className="grid grid-cols-3 gap-1.5 min-[380px]:gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-xl border px-2 py-1.5 text-center font-semibold transition-all min-[380px]:px-2.5 min-[380px]:py-2 ${
              option.value === value
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-900/30 dark:text-blue-200'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-600 dark:bg-gray-700/80 dark:text-gray-300 dark:hover:border-gray-500'
            }`}
          >
            <span className="text-[11px] min-[380px]:text-xs">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TargetDaysSelector;
