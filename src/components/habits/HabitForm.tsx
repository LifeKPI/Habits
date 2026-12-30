'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Palette,
  Check,
  Circle,
  ChevronDown,
  ChevronUp,
  Tag,
  Calendar,
  Target,
  Clock,
  CalendarCheck,
  LayoutGrid,
} from 'lucide-react';
import { habitCategories, type Habit } from '../../types/habit';
import HabitTemplates from './HabitTemplates';
import type { HabitTemplate } from './HabitTemplates';
import HabitTemplatesModal from './HabitTemplatesModal';
import { templateToHabitData, type HabitTemplate as CustomHabitTemplate } from '../../utils/habitTemplates';
import HabitCategoryAutocomplete from './HabitCategoryAutocomplete';
import TargetDaysSelector from './TargetDaysSelector';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/language-context';
import { motion, AnimatePresence } from 'framer-motion';
import { useToasts } from '../../contexts/ToastContext';

// Color options - only 8 main colors
const COLOR_OPTIONS = [
  { name: 'Blue', nameRu: 'Синий', value: '#3B82F6', class: 'bg-blue-100 border-blue-500' },
  { name: 'Red', nameRu: 'Красный', value: '#EF4444', class: 'bg-red-100 border-red-500' },
  { name: 'Orange', nameRu: 'Оранжевый', value: '#F59E0B', class: 'bg-orange-100 border-orange-500' },
  { name: 'Yellow', nameRu: 'Жёлтый', value: '#EAB308', class: 'bg-yellow-100 border-yellow-500' },
  { name: 'Green', nameRu: 'Зелёный', value: '#10B981', class: 'bg-green-100 border-green-500' },
  { name: 'Purple', nameRu: 'Фиолетовый', value: '#8B5CF6', class: 'bg-purple-100 border-purple-500' },
  { name: 'Pink', nameRu: 'Розовый', value: '#EC4899', class: 'bg-pink-100 border-pink-500' },
  { name: 'Cyan', nameRu: 'Бирюзовый', value: '#06B6D4', class: 'bg-cyan-100 border-cyan-500' },
];

type HabitFormProps = {
  onSubmit: (
    habit: Omit<
      Habit,
      | 'id'
      | 'userId'
      | 'completed'
      | 'createdAt'
      | 'updatedAt'
      | 'streak'
      | 'completionDates'
    >,
    extras?: { initialDays?: number; startDate?: string }
  ) => void | Promise<void>;
  onClose: () => void;
  habit?: Habit;
  existingHabits?: Habit[];
  /** При создании новой привычки сразу показать экран готовых шаблонов */
  initialTemplatesOpen?: boolean;
};

type OverlayViewportSize = {
  width: string;
  height: string;
};

const getOverlayViewportSize = (): OverlayViewportSize => {
  if (typeof window === 'undefined') {
    return { width: '100vw', height: '100vh' };
  }

  const rootZoom = Number.parseFloat(getComputedStyle(document.documentElement).zoom);
  const zoom = Number.isFinite(rootZoom) && rootZoom > 0 ? rootZoom : 1;
  const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
  const viewportHeight = window.visualViewport?.height ?? window.innerHeight;

  // The app scales the whole document to 72%, so fixed overlays need
  // unscaled viewport dimensions to cover the visible screen.
  return {
    width: String(viewportWidth / zoom) + 'px',
    height: String(viewportHeight / zoom) + 'px',
  };
};

function HabitForm({
  onSubmit,
  onClose,
  habit,
  existingHabits = [],
  initialTemplatesOpen = false,
}: HabitFormProps) {
  const [overlayViewportSize, setOverlayViewportSize] = useState<OverlayViewportSize>(
    getOverlayViewportSize,
  );
  const getTodayDateString = () => {
    const now = new Date();
    const tzOffsetMs = now.getTimezoneOffset() * 60 * 1000;
    return new Date(now.getTime() - tzOffsetMs).toISOString().slice(0, 10);
  };

  const getDateInputValue = (value?: string) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const tzOffsetMs = date.getTimezoneOffset() * 60 * 1000;
    return new Date(date.getTime() - tzOffsetMs).toISOString().slice(0, 10);
  };

  const formatDateForDisplay = (isoDate: string) => {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-');
    if (!year || !month || !day) return '';
    return `${day}.${month}.${year}`;
  };

  const formatDateInputWithDots = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
  };

  const parseDisplayDateToIso = (displayValue: string) => {
    const parts = displayValue.split('.');
    if (parts.length !== 3) return '';
    const [dayRaw, monthRaw, yearRaw] = parts;
    if (dayRaw.length !== 2 || monthRaw.length !== 2 || yearRaw.length !== 4) return '';
    const day = Number(dayRaw);
    const month = Number(monthRaw);
    const year = Number(yearRaw);
    if (!Number.isInteger(day) || !Number.isInteger(month) || !Number.isInteger(year)) return '';
    if (month < 1 || month > 12 || day < 1) return '';
    const candidate = new Date(year, month - 1, day);
    if (
      candidate.getFullYear() !== year ||
      candidate.getMonth() !== month - 1 ||
      candidate.getDate() !== day
    ) {
      return '';
    }
    return `${yearRaw}-${monthRaw}-${dayRaw}`;
  };

  const formatTimeInputWithColon = (rawValue: string) => {
    const digits = rawValue.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}:${digits.slice(2)}`;
  };

  const parseDisplayTimeToHHMM = (displayValue: string) => {
    const parts = displayValue.split(':');
    if (parts.length !== 2) return '';
    const [hoursRaw, minutesRaw] = parts;
    if (hoursRaw.length !== 2 || minutesRaw.length !== 2) return '';
    const hours = Number(hoursRaw);
    const minutes = Number(minutesRaw);
    if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return '';
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return '';
    return `${hoursRaw}:${minutesRaw}`;
  };

  const { deviceType } = useDevice();
  const { language } = useLanguage();
  const isMobile = deviceType === 'mobile';
  const { addToast } = useToasts();
  
  const [showTemplates, setShowTemplates] = useState(
    () => !habit && initialTemplatesOpen
  );
  /** Пока true — «Назад»/фон на шаблонах закрывают всю форму, а не только слой шаблонов */
  const templatesEntryStepRef = useRef(!habit && initialTemplatesOpen);
  const formScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [showCustomTemplates, setShowCustomTemplates] = useState(false);
  const [isTypeLockedByTemplate, setIsTypeLockedByTemplate] = useState(false);
  const [titleFocused, setTitleFocused] = useState(false);
  const [hasConfirmedTitle, setHasConfirmedTitle] = useState(() =>
    Boolean(habit?.title?.trim()),
  );
  const [showColorPicker, setShowColorPicker] = useState(false);
  const nativeDatePickerRef = useRef<HTMLInputElement | null>(null);
  const nativeTimePickerRef = useRef<HTMLInputElement | null>(null);
  const [formData, setFormData] = useState({
    title: habit?.title || '',
    description: habit?.description || '',
    frequency: habit?.frequency || 'daily',
    category: habit?.category || habitCategories[0],
    targetDays: habit?.targetDays || 60,
    color: habit?.color || '#3B82F6',
    icon: habit?.icon || '',
    type: habit?.type || 'good' as const,
    timeOfDay: habit?.timeOfDay || '',
    showInCalendar: habit?.showInCalendar || false,
  });
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState(() =>
    formatDateForDisplay(getDateInputValue(habit?.createdAt)),
  );
  const [startDateError, setStartDateError] = useState('');

  const openNativePicker = (pickerRef: React.RefObject<HTMLInputElement | null>) => {
    const input = pickerRef.current;
    if (!input) return;
    if (typeof (input as HTMLInputElement & { showPicker?: () => void }).showPicker === 'function') {
      (input as HTMLInputElement & { showPicker: () => void }).showPicker();
      return;
    }
    input.focus();
    input.click();
  };

  // Обновляем formData при изменении habit prop
  useEffect(() => {
    if (habit) {
      setIsTypeLockedByTemplate(false);
      setFormData({
        title: habit.title || '',
        description: habit.description || '',
        frequency: habit.frequency || 'daily',
        category: habit.category || habitCategories[0],
        targetDays: habit.targetDays || 60,
        color: habit.color || '',
        icon: habit.icon || '',
        type: habit.type || 'good' as const,
        timeOfDay: habit.timeOfDay || '',
        showInCalendar: habit.showInCalendar || false,
      });
      setStartDate(formatDateForDisplay(getDateInputValue(habit.createdAt)));
      setHasConfirmedTitle(Boolean(habit.title?.trim()));
    } else {
      setIsTypeLockedByTemplate(false);
      // При создании новой привычки сбрасываем форму, но сохраняем тип если он был выбран
      setFormData(prev => ({
        title: '',
        description: '',
        frequency: 'daily',
        category: habitCategories[0],
        targetDays: 60,
        color: '#3B82F6',
        icon: '',
        type: prev.type || 'good' as const, // Сохраняем выбранный тип
        timeOfDay: '',
        showInCalendar: false,
      }));
      setStartDate('');
      setHasConfirmedTitle(false);
    }
  }, [habit]);

  // Удаляем автоматическую очистку ошибки при изменении title
  // Ошибка будет очищаться только когда пользователь начинает вводить текст

  useEffect(() => {
    const updateOverlayViewportSize = () => {
      setOverlayViewportSize(getOverlayViewportSize());
    };

    window.addEventListener('resize', updateOverlayViewportSize);
    window.visualViewport?.addEventListener('resize', updateOverlayViewportSize);

    return () => {
      window.removeEventListener('resize', updateOverlayViewportSize);
      window.visualViewport?.removeEventListener('resize', updateOverlayViewportSize);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const originalBodyStyle = {
      overflow: document.body.style.overflow,
      margin: document.body.style.margin,
      padding: document.body.style.padding,
      position: document.body.style.position,
      width: document.body.style.width,
      height: document.body.style.height
    };
    
    document.body.style.overflow = 'hidden';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    document.body.style.height = '100%';
    
    const htmlElement = document.documentElement;
    htmlElement.style.overflow = 'hidden';
    htmlElement.style.margin = '0';
    htmlElement.style.padding = '0';
    
    return () => {
      document.body.style.overflow = originalBodyStyle.overflow;
      document.body.style.margin = originalBodyStyle.margin;
      document.body.style.padding = originalBodyStyle.padding;
      document.body.style.position = originalBodyStyle.position;
      document.body.style.width = originalBodyStyle.width;
      document.body.style.height = originalBodyStyle.height;
      htmlElement.style.overflow = '';
      htmlElement.style.margin = '';
      htmlElement.style.padding = '';
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      const errorMsg = language === 'ru' ? 'Укажите название привычки' : 'Please enter habit name';
      setError(errorMsg);
      addToast("error", errorMsg);
      return;
    }

    const isDuplicate = existingHabits.some(
      (existingHabit) =>
        existingHabit.title.toLowerCase() === formData.title.toLowerCase() &&
        (!habit || existingHabit.id !== habit.id)
    );

    if (isDuplicate) {
      const errorMsg = language === 'ru' ? 'Привычка с таким названием уже существует' : 'A habit with this name already exists';
      setError(errorMsg);
      addToast("error", errorMsg);
      return;
    }

    if (startDate.trim() && !parseDisplayDateToIso(startDate)) {
      const dateErrorMsg =
        language === 'ru'
          ? 'Укажите корректную дату начала в формате дд.мм.гггг'
          : 'Please enter a valid start date in dd.mm.yyyy format';
      setStartDateError(dateErrorMsg);
      setError(dateErrorMsg);
      addToast("error", dateErrorMsg);
      return;
    }

    const habitData: any = {
      title: formData.title.trim(),
      description: formData.description || '',
      frequency: formData.frequency,
      timeOfDay: parseDisplayTimeToHHMM(formData.timeOfDay) || '',
      category: formData.category,
      targetDays: formData.targetDays,
      color: formData.color,
      icon: formData.icon || formData.category,
      type: formData.type,
      showInCalendar: formData.showInCalendar,
    };

    const normalizedStartDate = parseDisplayDateToIso(startDate);
    try {
      await Promise.resolve(
        onSubmit(habitData, normalizedStartDate ? { startDate: normalizedStartDate } : undefined)
      );
      onClose();
    } catch (submitError) {
      // Ошибка уже обрабатывается в родителе (toast), форму не закрываем.
      console.error('Habit submit failed:', submitError);
    }
  };

  const leaveTemplatesToForm = () => {
    templatesEntryStepRef.current = false;
    setShowTemplates(false);
    const resetScrollTop = () => {
      if (formScrollContainerRef.current) {
        formScrollContainerRef.current.style.scrollBehavior = 'auto';
        formScrollContainerRef.current.scrollTop = 0;
      }
    };
    resetScrollTop();
    requestAnimationFrame(() => {
      requestAnimationFrame(resetScrollTop);
    });
  };

  const closeTemplatesOrForm = () => {
    if (templatesEntryStepRef.current) {
      onClose();
      return;
    }
    setShowTemplates(false);
  };

  const handleTemplateSelect = (template: HabitTemplate) => {
    const isDuplicate = existingHabits.some(
      (existingHabit) =>
        existingHabit.title.toLowerCase() === template.title.toLowerCase() &&
        (!habit || existingHabit.id !== habit.id),
    );

    if (isDuplicate) {
      const errorMsg = language === 'ru' ? 'Привычка с таким названием уже существует' : 'A habit with this name already exists';
      setError(errorMsg);
      addToast("error", errorMsg);
    } else {
      setError('');
    }

    setFormData({
      title: template.title,
      description: template.description || '',
      frequency: template.frequency,
      category: template.category,
      targetDays: template.targetDays,
      color: template.color || '#3B82F6',
      icon: template.icon || template.category,
      type: template.type || formData.type, // Используем тип из шаблона, если он есть
      timeOfDay: template.timeOfDay || '',
      showInCalendar: false,
    });
    setIsTypeLockedByTemplate(true);
    setStartDate(formatDateForDisplay(getTodayDateString()));
    setHasConfirmedTitle(Boolean(template.title?.trim()));
    leaveTemplatesToForm();
  };

  const handleCustomTemplateSelect = (template: CustomHabitTemplate) => {
    const habitData = templateToHabitData(template);
    
    const isDuplicate = existingHabits.some(
      (existingHabit) =>
        existingHabit.title.toLowerCase() === habitData.title?.toLowerCase() &&
        (!habit || existingHabit.id !== habit.id),
    );

    if (isDuplicate) {
      const errorMsg = language === 'ru' ? 'Привычка с таким названием уже существует' : 'A habit with this name already exists';
      setError(errorMsg);
      addToast("error", errorMsg);
    } else {
      setError('');
    }

    setFormData({
      title: habitData.title || '',
      description: habitData.description || '',
      frequency: habitData.frequency || 'daily',
      category: habitData.category || habitCategories[0],
      targetDays: habitData.targetDays || 60,
      color: habitData.color || '#3B82F6',
      icon: habitData.icon || habitData.category || '',
      type: habitData.type || 'good',
      timeOfDay: habitData.timeOfDay || '',
      showInCalendar: habitData.showInCalendar || false,
    });
    setIsTypeLockedByTemplate(true);
    setStartDate(formatDateForDisplay(getTodayDateString()));
    setHasConfirmedTitle(Boolean(habitData.title?.trim()));
    setShowCustomTemplates(false);
  };

  const frequencyOptions = [
    { value: 'daily' as const, label: language === 'ru' ? 'Ежедневно' : 'Daily' },
    { value: 'weekly' as const, label: language === 'ru' ? 'Еженедельно' : 'Weekly' },
  ];
  const shouldShowTypeField = formData.title.trim().length > 0 && hasConfirmedTitle;

  return (
    <div 
      className={`fixed inset-0 z-[10000] flex bg-black/50 ${
        isMobile ? 'items-stretch justify-stretch p-0' : 'items-center justify-center p-4'
      }`}
      style={
        isMobile
          ? {
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: overlayViewportSize.width,
              height: overlayViewportSize.height,
              maxHeight: overlayViewportSize.height,
              position: 'fixed',
              margin: 0,
              padding: 0,
            }
          : {
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: overlayViewportSize.width,
              height: overlayViewportSize.height,
              position: 'fixed',
              margin: 0,
              padding: '1rem',
            }
      }
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        role="dialog"
        className={`habit-form-dialog w-full border-[0.5px] border-gray-200 bg-white shadow-xl duration-200 animate-in fade-in zoom-in-95 dark:border-gray-700 dark:bg-gray-800 ${
          isMobile
            ? 'flex max-h-[100dvh] min-h-0 flex-1 flex-col overflow-hidden rounded-none border-0 shadow-none'
            : 'flex max-h-[90vh] min-h-0 max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl sm:max-w-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={
            isMobile
              ? 'flex min-h-0 flex-1 flex-col overflow-hidden p-0'
              : 'flex min-h-0 flex-1 flex-col overflow-hidden p-0'
          }
        >
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col [&_input]:text-base [&_label]:text-base [&_button]:text-base"
          >
            {/* Header */}
            <div
              className={`flex items-center justify-between gap-2 ${
                isMobile
                  ? 'relative flex-shrink-0 border-b border-gray-200 px-4 py-3 dark:border-gray-700'
                  : 'mb-3 pt-3'
              }`}
            >
              <h2 className="min-w-0 flex-1 truncate text-center text-xl font-semibold text-gray-900 dark:text-white">
                {habit 
                  ? (language === 'ru' ? 'Редактировать привычку' : 'Edit Habit')
                  : (language === 'ru' ? 'Новая привычка' : 'New Habit')}
              </h2>
            </div>

            <div
              ref={formScrollContainerRef}
              className={isMobile ? 'min-h-0 flex-1 overflow-y-auto p-3 min-[380px]:p-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800' : 'min-h-0 flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800'}
            >
              {/* Title Field */}
              <div className={isMobile ? 'mb-3 min-[380px]:mb-4' : 'mb-4'}>
                <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'ru' ? 'Название' : 'Name'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setFormData({ ...formData, title: nextTitle });
                      if (!nextTitle.trim()) {
                        setHasConfirmedTitle(false);
                      }
                      // Очищаем ошибку только если пользователь начал вводить текст
                      if (error && e.target.value.trim()) {
                        setError('');
                      }
                    }}
                    onBlur={() => {
                      if (formData.title.trim()) {
                        setHasConfirmedTitle(true);
                      }
                      setTitleFocused(false);
                    }}
                    onFocus={() => setTitleFocused(true)}
                    placeholder={language === 'ru' ? 'Например: Утренняя зарядка' : 'For example: Morning workout'}
                    maxLength={30}
                    className={`w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 pr-20 font-medium text-gray-900 outline-none placeholder:text-gray-400 focus:border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-gray-500 ${
                      isMobile ? 'text-sm min-[380px]:text-base' : 'text-base'
                    } ${error ? 'border-red-500 text-red-600 dark:border-red-400 dark:text-red-300' : ''}`}
                    required
                    autoFocus={!isMobile}
                  />
                  <button
                    type="button"
                    onClick={() => setShowTemplates(true)}
                    className={`absolute right-1 top-1/2 -translate-y-1/2 shrink-0 rounded-md bg-blue-50 font-medium text-blue-600 transition-colors hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50 ${
                      formData.title.trim()
                        ? 'inline-flex h-7 w-7 items-center justify-center p-0'
                        : isMobile
                          ? 'px-2 py-0.5 text-[11px] min-[380px]:px-3 min-[380px]:py-1 min-[380px]:text-xs'
                          : 'px-3 py-1 text-xs'
                    }`}
                    aria-label={language === 'ru' ? 'Шаблоны' : 'Templates'}
                    title={language === 'ru' ? 'Шаблоны' : 'Templates'}
                  >
                    {formData.title.trim() ? <LayoutGrid className="h-3.5 w-3.5" /> : (language === 'ru' ? 'Шаблоны' : 'Templates')}
                  </button>
                </div>
              </div>

              {/* Error message */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: -10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -10, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`overflow-hidden rounded-lg border border-red-200 bg-red-50 text-red-800 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-200 ${
                      isMobile ? 'mb-3 p-2 text-xs min-[380px]:mb-4 min-[380px]:p-3 min-[380px]:text-sm' : 'mb-4 p-3'
                    }`}
                  >
                    <span className={`font-medium ${isMobile ? '' : 'text-sm'}`}>{error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Color Picker */}
              <div className={isMobile ? 'mb-3 min-[380px]:mb-4' : 'mb-4'}>
                <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'ru' ? 'Цвет' : 'Color'}
                </label>
                <div className={isMobile ? 'grid grid-cols-8 gap-1 min-[380px]:gap-2' : 'grid grid-cols-8 gap-2'}>
                  {COLOR_OPTIONS.map((color) => {
                    const isSelected = formData.color === color.value;
                    const isNeutral = color.isNeutral || color.value === '';
                    
                    return (
                      <button
                        key={color.value || 'none'}
                        type="button"
                        onClick={() => setFormData({ ...formData, color: color.value })}
                        className={`rounded-full border-2 transition-all ${
                          isMobile ? 'h-7 w-7 min-[380px]:h-8 min-[380px]:w-8' : 'h-8 w-8'
                        } ${
                          isSelected
                            ? 'relative overflow-hidden border-black dark:border-white'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                        } ${isNeutral ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                        style={!isNeutral ? { backgroundColor: color.value } : {}}
                        aria-label={`Выбрать цвет ${color.nameRu}`}
                      >
                        {isSelected && (
                          <div className="pointer-events-none absolute inset-0 z-0 rounded-full bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Fields in Grid Layout */}
              <div className={`mt-1 ${isMobile ? 'min-h-0 flex-1 space-y-3 min-[380px]:space-y-3.5' : 'space-y-3'}`}>
                {/* Type — segmented */}
                <AnimatePresence initial={false}>
                  {shouldShowTypeField && (
                    <motion.div
                      key="type-field"
                      initial={{ opacity: 0, y: -8, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: 'auto' }}
                      exit={{ opacity: 0, y: -8, height: 0 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="overflow-hidden pt-2 min-[380px]:pt-3"
                    >
                      <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                        {language === 'ru' ? 'Тип привычки' : 'Habit Type'}
                      </label>
                      <div
                        className={`flex rounded-xl border border-gray-200 bg-gray-100/70 p-0.5 dark:border-gray-600 dark:bg-gray-900/40 ${
                          isTypeLockedByTemplate ? 'opacity-70' : ''
                        }`}
                        role="group"
                        aria-label={language === 'ru' ? 'Тип привычки' : 'Habit type'}
                        aria-disabled={isTypeLockedByTemplate}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isTypeLockedByTemplate) return;
                            setFormData({ ...formData, type: 'good' });
                          }}
                          disabled={isTypeLockedByTemplate}
                          className={`flex-1 rounded-lg font-semibold transition-all ${
                            isMobile ? 'py-1.5 text-[11px] min-[380px]:py-2 min-[380px]:text-xs' : 'py-2 text-xs'
                          } ${
                            formData.type === 'good'
                              ? 'bg-white dark:bg-gray-800 text-blue-700 dark:text-blue-300 shadow-sm'
                              : 'text-gray-500 dark:text-gray-400'
                          } ${
                            isTypeLockedByTemplate
                              ? 'cursor-not-allowed'
                              : 'hover:text-gray-700 dark:hover:text-gray-200'
                          }`}
                        >
                          {language === 'ru' ? 'Полезная' : 'Good'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isTypeLockedByTemplate) return;
                            setFormData({ ...formData, type: 'bad' });
                          }}
                          disabled={isTypeLockedByTemplate}
                          className={`flex-1 rounded-lg font-semibold transition-all ${
                            isMobile ? 'py-1.5 text-[11px] min-[380px]:py-2 min-[380px]:text-xs' : 'py-2 text-xs'
                          } ${
                            formData.type === 'bad'
                              ? 'bg-white dark:bg-gray-800 text-red-700 dark:text-red-300 shadow-sm'
                              : 'text-gray-500 dark:text-gray-400'
                          } ${
                            isTypeLockedByTemplate
                              ? 'cursor-not-allowed'
                              : 'hover:text-gray-700 dark:hover:text-gray-200'
                          }`}
                        >
                          {language === 'ru' ? 'Вредная' : 'Bad'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              {/* Frequency — segmented */}
              <AnimatePresence initial={false}>
                {shouldShowTypeField && (
                  <motion.div
                    key="frequency-field"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                      {language === 'ru' ? 'Частота' : 'Frequency'}
                    </label>
                    <div
                      className="flex rounded-xl border border-gray-200 bg-gray-100/70 p-0.5 dark:border-gray-600 dark:bg-gray-900/40"
                      role="group"
                      aria-label={language === 'ru' ? 'Частота' : 'Frequency'}
                    >
                      {frequencyOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormData({ ...formData, frequency: option.value })}
                          className={`flex-1 rounded-lg font-semibold transition-all ${
                            isMobile ? 'py-1.5 text-[11px] min-[380px]:py-2 min-[380px]:text-xs' : 'py-2 text-xs'
                          } ${
                            formData.frequency === option.value
                              ? 'bg-white dark:bg-gray-800 text-blue-700 dark:text-blue-300 shadow-sm'
                              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Time of Day */}
              <div className="pt-2 min-[380px]:pt-3">
                <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'ru' ? 'Дата начала' : 'Start date'}
                </label>
                <div className="flex items-center gap-1.5 min-[380px]:gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Calendar className="pointer-events-none absolute left-2 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 min-[380px]:left-2.5 min-[380px]:h-4 min-[380px]:w-4 dark:text-gray-500" />
                    <input
                      ref={nativeDatePickerRef}
                      type="date"
                      value={parseDisplayDateToIso(startDate)}
                      onChange={(e) => setStartDate(formatDateForDisplay(e.target.value))}
                      className="pointer-events-none absolute inset-0 h-0 w-0 opacity-0"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder={language === 'ru' ? 'дд.мм.гггг' : 'dd.mm.yyyy'}
                      value={startDate}
                      onChange={(e) => {
                        const nextValue = formatDateInputWithDots(e.target.value);
                        setStartDate(nextValue);
                        if (startDateError) {
                          setStartDateError('');
                        }
                      }}
                      onBlur={() => {
                        if (!startDate.trim()) {
                          setStartDateError('');
                          return;
                        }
                        if (!parseDisplayDateToIso(startDate)) {
                          setStartDateError(
                            language === 'ru'
                              ? 'Некорректная дата'
                              : 'Invalid date'
                          );
                        } else {
                          setStartDateError('');
                        }
                      }}
                      className={`w-full rounded-md border bg-gray-100 pr-9 text-gray-900 focus:border-gray-300 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-gray-500 ${
                        isMobile
                          ? 'py-1.5 pl-8 text-sm min-[380px]:py-2 min-[380px]:pl-9 min-[380px]:text-base'
                          : 'py-2 pl-9 text-sm'
                      } ${startDateError ? 'border-red-500 dark:border-red-400' : 'border-gray-200'}`}
                    />
                    <button
                      type="button"
                      onClick={() => openNativePicker(nativeDatePickerRef)}
                      className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-md p-1 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                      aria-label={language === 'ru' ? 'Выбрать дату' : 'Pick date'}
                    >
                      <Calendar className="h-3.5 w-3.5 min-[380px]:h-4 min-[380px]:w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStartDate(formatDateForDisplay(getTodayDateString()))}
                    className={`shrink-0 rounded-md border border-gray-200 bg-gray-100 font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 ${
                      isMobile
                        ? 'px-2 py-1 text-[10px] min-[380px]:px-2.5 min-[380px]:text-xs'
                        : 'px-2.5 py-1 text-xs'
                    }`}
                  >
                    {language === 'ru' ? 'Сегодня' : 'Today'}
                  </button>
                </div>
                {startDateError && (
                  <p className="mt-1 text-[11px] text-red-600 dark:text-red-400">
                    {startDateError}
                  </p>
                )}
              </div>

              {/* Time of Day */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'ru' ? 'Время' : 'Time'}
                </label>
                <div className="flex items-center gap-1.5 min-[380px]:gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Clock className="pointer-events-none absolute left-2 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 min-[380px]:left-2.5 min-[380px]:h-4 min-[380px]:w-4 dark:text-gray-500" />
                    <input
                      ref={nativeTimePickerRef}
                      type="time"
                      value={parseDisplayTimeToHHMM(formData.timeOfDay)}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          timeOfDay: e.target.value,
                        })
                      }
                      className="pointer-events-none absolute inset-0 h-0 w-0 opacity-0"
                      tabIndex={-1}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder={language === 'ru' ? 'чч:мм' : 'hh:mm'}
                      value={formData.timeOfDay}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          timeOfDay: formatTimeInputWithColon(e.target.value),
                        })
                      }
                      className={`w-full rounded-md border border-gray-200 bg-gray-100 pr-9 text-gray-900 focus:border-gray-300 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:focus:border-gray-500 ${
                        isMobile
                          ? 'py-1.5 pl-8 text-sm min-[380px]:py-2 min-[380px]:pl-9 min-[380px]:text-base'
                          : 'py-2 pl-9 text-sm'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => openNativePicker(nativeTimePickerRef)}
                      className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-md p-1 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-gray-200"
                      aria-label={language === 'ru' ? 'Выбрать время' : 'Pick time'}
                    >
                      <Clock className="h-3.5 w-3.5 min-[380px]:h-4 min-[380px]:w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      const hours = String(now.getHours()).padStart(2, '0');
                      const minutes = String(now.getMinutes()).padStart(2, '0');
                      setFormData((current) => ({ ...current, timeOfDay: `${hours}:${minutes}` }));
                    }}
                    className={`shrink-0 rounded-md border border-gray-200 bg-gray-100 font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 ${
                      isMobile
                        ? 'px-2 py-1 text-[10px] min-[380px]:px-2.5 min-[380px]:text-xs'
                        : 'px-2.5 py-1 text-xs'
                    }`}
                  >
                    {language === 'ru' ? 'Сейчас' : 'Now'}
                  </button>
                  {formData.timeOfDay && (
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, timeOfDay: '' })}
                      className="shrink-0 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      aria-label={language === 'ru' ? 'Очистить время' : 'Clear time'}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Target Days */}
              <div className="pt-2 min-[380px]:pt-3">
                <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'ru' ? 'Цель (дней)' : 'Target (days)'}
                </label>
                <TargetDaysSelector
                  value={formData.targetDays}
                  onChange={(targetDays) => setFormData({ ...formData, targetDays })}
                  language={language === 'ru' ? 'ru' : 'en'}
                />
              </div>

              {/* Show in Calendar */}
              <div className="pt-2 min-[380px]:pt-3 flex items-center justify-between gap-3">
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'ru' ? 'Отобразить в разделе "Календарь"' : 'Show in "Calendar" section'}
                </label>
                <div className="flex items-center justify-end gap-1.5 min-[380px]:gap-2">
                  <span
                    className={`text-gray-500 dark:text-gray-400 ${
                      isMobile ? 'text-[10px] leading-tight min-[380px]:text-xs' : 'text-xs'
                    }`}
                  >
                    {formData.showInCalendar 
                      ? (language === 'ru' ? 'Показывать как задачу' : 'Show as task')
                      : (language === 'ru' ? 'Не показывать' : 'Hidden')
                    }
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, showInCalendar: !formData.showInCalendar })}
                    className={`relative h-5 w-10 rounded-full transition-colors ${
                      formData.showInCalendar 
                        ? 'bg-blue-600' 
                        : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span 
                      className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        formData.showInCalendar ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
            </div>

            {/* Action Buttons */}
            <div
              className={`flex shrink-0 items-center justify-center gap-1.5 min-[380px]:gap-2 ${
                isMobile
                  ? 'border-t border-gray-200 bg-gray-50 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] dark:border-gray-700 dark:bg-gray-800/50'
                  : 'border-t border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50'
              }`}
            >
              <button
                type="button"
                onClick={onClose}
                className={`relative inline-flex items-center justify-center overflow-hidden whitespace-nowrap rounded-lg font-semibold transition-colors disabled:pointer-events-none bg-gray-100 text-gray-700 shadow-sm outline-[0.5px] -outline-offset-1 outline-gray-300 hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-gray-700 dark:text-gray-300 dark:outline-gray-600 dark:hover:bg-gray-600 ${
                  isMobile
                    ? 'h-10 min-h-10 min-w-[8rem] px-3 py-2 text-sm leading-4 min-[380px]:min-w-[8.75rem] min-[380px]:px-4'
                    : 'h-8 min-h-8 p-2 px-[0.625rem] text-sm leading-4 tracking-[0.00813rem]'
                }`}
              >
                {language === 'ru' ? 'Отменить' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={!formData.title.trim()}
                className={`relative inline-flex items-center justify-center overflow-hidden whitespace-nowrap rounded-lg font-semibold text-white transition-opacity disabled:pointer-events-none disabled:opacity-50 bg-[#4169FF] shadow-md hover:bg-blue-700 ${
                  isMobile
                    ? 'h-10 min-h-10 min-w-[8rem] px-3 py-2 text-sm leading-4 min-[380px]:min-w-[8.75rem] min-[380px]:px-4'
                    : 'h-8 min-h-8 p-2 px-[0.625rem] text-sm leading-4 tracking-[0.00813rem]'
                }`}
              >
                <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                <span className="relative z-10">
                  {habit 
                    ? (language === 'ru' ? 'Сохранить' : 'Save')
                    : (language === 'ru' ? 'Создать' : 'Create')}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Templates Modals */}
      {showTemplates && (
        <HabitTemplates
          onSelect={handleTemplateSelect}
          onClose={closeTemplatesOrForm}
          existingHabits={existingHabits}
          onCreateCustom={() => {
            setError('');
            leaveTemplatesToForm();
          }}
        />
      )}

      {showCustomTemplates && (
        <HabitTemplatesModal
          isOpen={showCustomTemplates}
          onSelect={handleCustomTemplateSelect}
          onClose={() => setShowCustomTemplates(false)}
        />
      )}
    </div>
  );
}

export default HabitForm;
