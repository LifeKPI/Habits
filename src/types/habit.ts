import {
  Heart,
  Dumbbell,
  Brain,
  BookOpen,
  PiggyBank,
  Users,
  Sparkles,
  Palette,
  Briefcase,
  Target,
  CircleDot,
} from 'lucide-react';

export type HabitType = 'good' | 'bad';

export type Habit = {
  id: string;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly';
  timeOfDay?: string; // Время выполнения привычки (формат HH:mm)
  category: string;
  streak: number;
  targetDays: number;
  completionDates: string[];
  completed: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
  icon?: string;
  color?: string;
  type: HabitType; // Добавляем поле для различения хороших и плохих привычек
  paused?: boolean; // Статус приостановки
  pauseStartDate?: string; // Дата начала приостановки
  pauseEndDate?: string; // Дата окончания приостановки
  // Интеграция с календарём
  showInCalendar?: boolean; // Отображать привычку в календаре как задачу
  // Время сна
  trackSleep?: boolean; // Отслеживать время сна
  bedtime?: string; // Во сколько ложится спать (формат HH:mm)
  wakeTime?: string; // Во сколько встает (формат HH:mm)
  // Числовые значения
  isNumeric?: boolean; // Привычка с числовым значением
  numericUnit?: string; // Единица измерения (стаканов, шагов, км и т.д.)
  numericTarget?: number; // Целевое значение (например, 8 стаканов воды)
  numericCompletionData?: Record<string, number>; // Данные о числовых значениях по датам { "2025-01-15": 5 }
  sortOrder?: number; // Пользовательский порядок отображения в списке
  /** Порядок строки в календаре (вместе с задачами); общий масштаб с UserTask.calendarLaneRank */
  calendarLaneRank?: number;
};

export const habitCategories = [
  'Общее',
  'Здоровье',
  'Фитнес',
  'Продуктивность',
  'Обучение',
  'Финансы',
  'Отношения',
  'Духовность',
  'Творчество',
  'Карьера',
  'Личное развитие',
] as const;

export const habitIcons = {
  Общее: CircleDot,
  Здоровье: Heart,
  Фитнес: Dumbbell,
  Продуктивность: Brain,
  Обучение: BookOpen,
  Финансы: PiggyBank,
  Отношения: Users,
  Духовность: Sparkles,
  Творчество: Palette,
  Карьера: Briefcase,
  'Личное развитие': Target,
} as const;

export type HabitCategory = (typeof habitCategories)[number];

export type HabitStats = {
  total: number;
  active: number;
  completed: number;
  streak: number;
  bestStreak: number;
  completionRate: number;
  byCategory: Record<HabitCategory, number>;
};

export type HabitFilters = {
  category: HabitCategory | 'all';
  status: 'all' | 'active' | 'completed';
  sortBy: 'name' | 'streak' | 'progress' | 'created';
  type?: HabitType | 'all'; // Добавляем возможность фильтрации по типу привычки
};
