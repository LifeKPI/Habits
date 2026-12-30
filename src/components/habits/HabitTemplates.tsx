'use client';

import {
  X,
  Check,
  TrendingUp,
  Tag,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  Sparkles,
  ArrowLeft,
  PenLine,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDevice } from '../../contexts/DeviceContext';
import { useLanguage } from '../../contexts/language-context';
import { habitIcons, type HabitCategory, type Habit } from '../../types/habit';
import { useState, useMemo } from 'react';

/** Сколько полезных шаблонов показывать в модалке (после сортировки). */
const MAX_GOOD_HABIT_TEMPLATES = 15;

export type HabitTemplate = {
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly';
  timeOfDay?: string;
  category: string;
  targetDays: number;
  icon?: string;
  color?: string;
  popular?: boolean;
  type?: 'good' | 'bad'; // Add type field to distinguish between good and bad habits
  tags?: string[]; // Add tags array to the template type
};

type HabitTemplatesProps = {
  onSelect: (template: HabitTemplate) => void;
  onClose: () => void;
  /** Закрыть шаблоны и вернуться к форме своей привычки (например из HabitForm) */
  onCreateCustom?: () => void;
  existingHabits?: Habit[];
};

// Готовые шаблоны хороших привычек
const goodHabitTemplates: HabitTemplate[] = [
  {
    title: 'Утренняя зарядка',
    description: 'Делать зарядку каждое утро для бодрости и здоровья',
    frequency: 'daily',
    timeOfDay: '07:00',
    category: 'Фитнес',
    targetDays: 60,
    color: '#3B82F6',
    popular: true,
    type: 'good',
    tags: ['Спорт', 'Ментальное здоровье'],
  },
  {
    title: 'Чтение книг',
    description: 'Читать не менее 20 минут в день для саморазвития',
    frequency: 'daily',
    timeOfDay: '21:00',
    category: 'Обучение',
    targetDays: 60,
    color: '#8B5CF6',
    popular: true,
    type: 'good',
    tags: ['Образование', 'Ментальное здоровье'],
  },
  {
    title: 'Медитация',
    description:
      '10 минут медитации для снижения стресса и улучшения концентрации',
    frequency: 'daily',
    timeOfDay: '08:00',
    category: 'Духовность',
    targetDays: 60,
    color: '#10B981',
    popular: true,
    type: 'good',
    tags: ['Ментальное здоровье', 'Духовность'],
  },
  {
    title: 'Уделить время себе',
    description: 'Ежедневно выделять время на отдых и восстановление ресурса',
    frequency: 'daily',
    timeOfDay: '20:30',
    category: 'Ментальное здоровье',
    targetDays: 60,
    color: '#6366F1',
    popular: true,
    type: 'good',
    tags: ['Ментальное здоровье', 'Личное развитие'],
  },
  {
    title: 'Благотворительность',
    description: 'Еженедельная помощь нуждающимся или пожертвование',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Духовность',
    targetDays: 90,
    color: '#8B5CF6',
    type: 'good',
    tags: ['Духовность', 'Отношения', 'Финансы'],
  },
  {
    title: 'Планирование дня',
    description: 'Составлять план на день для повышения продуктивности',
    frequency: 'daily',
    timeOfDay: '07:30',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#F59E0B',
    popular: true,
    type: 'good',
    tags: ['Продуктивность', 'Ментальное здоровье'],
  },
  {
    title: 'Тренировка',
    description: 'Регулярные физические нагрузки для поддержания формы',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Фитнес',
    targetDays: 60,
    color: '#EF4444',
    popular: true,
    type: 'good',
    tags: ['Спорт', 'Ментальное здоровье'],
  },
  {
    title: 'Откладывать деньги',
    description: 'Откладывать 10% от дохода каждый месяц',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Финансы',
    targetDays: 90,
    color: '#10B981',
    type: 'good',
    tags: ['Финансы'],
  },
  {
    title: 'Звонок близким',
    description: 'Поддерживать связь с семьей и друзьями',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'good',
    tags: ['Отношения', 'Ментальное здоровье'],
  },
  {
    title: 'Творческое хобби',
    description: 'Уделять время любимому творческому занятию',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Творчество',
    targetDays: 60,
    color: '#EC4899',
    type: 'good',
    tags: ['Творчество', 'Ментальное здоровье'],
  },
  {
    title: 'Изучение нового навыка',
    description: 'Посвящать время изучению нового профессионального навыка',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Карьера',
    targetDays: 90,
    color: '#6366F1',
    type: 'good',
    tags: ['Карьера', 'Образование'],
  },
  {
    title: 'Практика благодарности',
    description: 'Записывать 3 вещи, за которые вы благодарны',
    frequency: 'daily',
    timeOfDay: '21:00',
    category: 'Личное развитие',
    targetDays: 60,
    color: '#F59E0B',
    type: 'good',
    tags: ['Ментальное здоровье', 'Духовность'],
  },
  // Новые шаблоны хороших привычек
  {
    title: 'Йога',
    description: 'Практика йоги для гибкости и внутреннего спокойствия',
    frequency: 'daily',
    timeOfDay: '18:00',
    category: 'Фитнес',
    targetDays: 60,
    color: '#3B82F6',
    type: 'good',
    tags: ['Спорт', 'Ментальное здоровье', 'Духовность'],
  },
  {
    title: 'Изучение языка',
    description: 'Уделять 15 минут в день изучению иностранного языка',
    frequency: 'daily',
    timeOfDay: '19:00',
    category: 'Обучение',
    targetDays: 90,
    color: '#8B5CF6',
    popular: true,
    type: 'good',
    tags: ['Образование', 'Карьера'],
  },
  {
    title: 'Прогулка на свежем воздухе',
    description: 'Ежедневная прогулка для здоровья и хорошего настроения',
    frequency: 'daily',
    timeOfDay: '17:30',
    category: 'Здоровье',
    targetDays: 60,
    color: '#10B981',
    popular: true,
    type: 'good',
    tags: ['Спорт', 'Ментальное здоровье'],
  },
  {
    title: 'Ведение дневника',
    description: 'Записывать свои мысли и впечатления для рефлексии',
    frequency: 'daily',
    timeOfDay: '21:30',
    category: 'Личное развитие',
    targetDays: 60,
    color: '#F59E0B',
    type: 'good',
    tags: ['Ментальное здоровье', 'Творчество'],
  },
  {
    title: 'Растяжка',
    description: 'Растяжка для улучшения гибкости и предотвращения травм',
    frequency: 'daily',
    timeOfDay: '20:00',
    category: 'Фитнес',
    targetDays: 60,
    color: '#EF4444',
    type: 'good',
    tags: ['Спорт'],
  },
  {
    title: 'Здоровый завтрак',
    description: 'Начинать день с полноценного питательного завтрака',
    frequency: 'daily',
    timeOfDay: '08:30',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    type: 'good',
    tags: ['Питание'],
  },
  {
    title: 'Техника Помодоро',
    description: 'Работа по методу Помодоро для повышения продуктивности',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#F59E0B',
    type: 'good',
    tags: ['Продуктивность', 'Карьера'],
  },
  {
    title: 'Уборка дома',
    description: 'Поддерживать порядок в доме, уделяя 15 минут в день',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Личное развитие',
    targetDays: 60,
    color: '#10B981',
    type: 'good',
    tags: ['Продуктивность'],
  },
  {
    title: 'Контрастный душ',
    description: 'Контрастный душ для укрепления иммунитета и бодрости',
    frequency: 'daily',
    timeOfDay: '07:15',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    type: 'good',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Чтение профессиональной литературы',
    description: 'Развитие в профессиональной сфере через чтение',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Карьера',
    targetDays: 90,
    color: '#6366F1',
    type: 'good',
    tags: ['Карьера', 'Образование'],
  },
  {
    title: 'Нетворкинг',
    description: 'Расширение профессиональных связей и знакомств',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Карьера',
    targetDays: 90,
    color: '#6366F1',
    type: 'good',
    tags: ['Карьера', 'Отношения'],
  },
  {
    title: 'Волонтёрство',
    description: 'Помощь другим и участие в социальных проектах',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 90,
    color: '#8B5CF6',
    type: 'good',
    tags: ['Отношения', 'Духовность'],
  },
  {
    title: 'Семейный ужин',
    description: 'Совместный ужин с семьей без гаджетов',
    frequency: 'daily',
    timeOfDay: '19:00',
    category: 'Отношения',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'good',
    tags: ['Отношения', 'Питание'],
  },
  {
    title: 'Планирование бюджета',
    description: 'Еженедельный анализ и планирование личных финансов',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Финансы',
    targetDays: 90,
    color: '#10B981',
    type: 'good',
    tags: ['Финансы', 'Продуктивность'],
  },
  {
    title: 'Пить воду',
    description: 'Выпивать 8 стаканов воды в день для здоровья',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 60,
    color: '#06B6D4',
    popular: true,
    type: 'good',
    tags: ['Здоровье', 'Питание'],
  },
];

// Готовые шаблоны плохих привычек (для отслеживания и избавления)
const badHabitTemplates: HabitTemplate[] = [
  {
    title: 'Не курить',
    description: 'Отказ от курения для улучшения здоровья',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 90,
    color: '#EF4444',
    popular: true,
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не употреблять алкоголь',
    description: 'Отказ от алкоголя для улучшения здоровья и продуктивности',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 90,
    color: '#F59E0B',
    popular: true,
    type: 'bad',
    tags: ['Ментальное здоровье', 'Духовность'],
  },
  {
    title: 'Не прокрастинировать',
    description: 'Избегать откладывания важных дел на потом',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#8B5CF6',
    popular: true,
    type: 'bad',
    tags: ['Продуктивность', 'Карьера'],
  },
  {
    title: 'Не проверять соцсети утром',
    description: 'Не тратить время на соцсети в первый час после пробуждения',
    frequency: 'daily',
    timeOfDay: '08:00',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#10B981',
    type: 'bad',
    tags: ['Продуктивность', 'Ментальное здоровье'],
  },
  {
    title: 'Не есть после 19:00',
    description: 'Избегать приема пищи в вечернее время для здорового сна',
    frequency: 'daily',
    timeOfDay: '19:00',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    popular: true,
    type: 'bad',
    tags: ['Питание'],
  },
  {
    title: 'Не тратить деньги импульсивно',
    description: 'Избегать незапланированных покупок',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Финансы',
    targetDays: 60,
    color: '#10B981',
    type: 'bad',
    tags: ['Финансы'],
  },
  {
    title: 'Не критиковать других',
    description: 'Избегать негативных суждений о других людях',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Отношения', 'Духовность'],
  },
  {
    title: 'Не откладывать сон',
    description: 'Ложиться спать вовремя, не откладывая',
    frequency: 'daily',
    timeOfDay: '22:00',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    popular: true,
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  // Православные привычки (избавление от плохих)
  {
    title: 'Не осуждать других',
    description: 'Воздерживаться от осуждения других людей',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Духовность',
    targetDays: 60,
    color: '#8B5CF6',
    popular: true,
    type: 'bad',
    tags: ['Духовность', 'Отношения'],
  },
  {
    title: 'Не гневаться',
    description: 'Контролировать гнев и раздражение',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Духовность',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Духовность', 'Ментальное здоровье'],
  },
  {
    title: 'Не сквернословить',
    description: 'Избегать использования бранных слов',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Духовность',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Духовность', 'Отношения'],
  },
  {
    title: 'Не завидовать',
    description: 'Избавление от зависти к другим людям',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Духовность',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Духовность', 'Ментальное здоровье'],
  },
  // Новые шаблоны плохих привычек
  {
    title: 'Не есть фастфуд',
    description: 'Отказ от вредной быстрой еды для здоровья',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 90,
    color: '#EF4444',
    popular: true,
    type: 'bad',
    tags: ['Питание'],
  },
  {
    title: 'Не грызть ногти',
    description: 'Избавление от привычки грызть ногти',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не сутулиться',
    description: 'Следить за осанкой и не сутулиться',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 60,
    color: '#10B981',
    type: 'bad',
    tags: ['Спорт'],
  },
  {
    title: 'Не перебивать собеседника',
    description: 'Дослушивать собеседника до конца, не перебивая',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Отношения'],
  },
  {
    title: 'Не жаловаться',
    description: 'Избегать негативных жалоб и нытья',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Личное развитие',
    targetDays: 60,
    color: '#F59E0B',
    type: 'bad',
    tags: ['Ментальное здоровье', 'Отношения'],
  },
  {
    title: 'Не смотреть телевизор перед сном',
    description: 'Отказ от просмотра телевизора за час до сна',
    frequency: 'daily',
    timeOfDay: '21:00',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не пить кофе после обеда',
    description: 'Отказ от кофеина во второй половине дня для лучшего сна',
    frequency: 'daily',
    timeOfDay: '14:00',
    category: 'Здоровье',
    targetDays: 60,
    color: '#EF4444',
    type: 'bad',
    tags: ['Питание', 'Ментальное здоровье'],
  },
  {
    title: 'Не использовать телефон за рулём',
    description: 'Безопасное вождение без отвлечения на телефон',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 90,
    color: '#EF4444',
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не оставлять дела на последний момент',
    description: 'Избегать спешки и выполнять задачи заблаговременно',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Продуктивность', 'Карьера'],
  },
  {
    title: 'Не есть сладкое',
    description: 'Отказ или ограничение потребления сладостей',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 90,
    color: '#EF4444',
    type: 'bad',
    tags: ['Питание'],
  },
  {
    title: 'Не проводить время в соцсетях перед сном',
    description: 'Отказ от соцсетей за час до сна для лучшего качества отдыха',
    frequency: 'daily',
    timeOfDay: '21:00',
    category: 'Здоровье',
    targetDays: 60,
    color: '#3B82F6',
    popular: true,
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не брать работу на дом',
    description: 'Разделение рабочего и личного времени',
    frequency: 'daily',
    timeOfDay: '18:00',
    category: 'Карьера',
    targetDays: 60,
    color: '#6366F1',
    type: 'bad',
    tags: ['Карьера', 'Ментальное здоровье'],
  },
  {
    title: 'Не реагировать на провокации',
    description: 'Сохранять спокойствие в конфликтных ситуациях',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 60,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Отношения', 'Ментальное здоровье'],
  },
  {
    title: 'Не использовать телефон в постели',
    description: 'Не брать телефон в постель для улучшения качества сна',
    frequency: 'daily',
    timeOfDay: '22:00',
    category: 'Здоровье',
    targetDays: 60,
    color: '#EF4444',
    popular: true,
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не переедать',
    description: 'Контролировать размер порций и не есть до чувства тяжести',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 60,
    color: '#EF4444',
    popular: true,
    type: 'bad',
    tags: ['Питание', 'Здоровье'],
  },
  {
    title: 'Не пить газировку',
    description: 'Заменить газированные напитки на воду и чай',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 60,
    color: '#06B6D4',
    type: 'bad',
    tags: ['Питание', 'Здоровье'],
  },
  {
    title: 'Не опаздывать',
    description: 'Приходить вовремя на встречи и мероприятия',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#8B5CF6',
    popular: true,
    type: 'bad',
    tags: ['Продуктивность', 'Карьера'],
  },
  {
    title: 'Не откладывать важные дела',
    description: 'Выполнять важные задачи сразу, не откладывая на потом',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#6366F1',
    popular: true,
    type: 'bad',
    tags: ['Продуктивность', 'Карьера'],
  },
  {
    title: 'Не тратить время впустую',
    description: 'Использовать время продуктивно, избегать бесцельного времяпрепровождения',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Продуктивность',
    targetDays: 60,
    color: '#F59E0B',
    type: 'bad',
    tags: ['Продуктивность'],
  },
  {
    title: 'Не сплетничать',
    description: 'Избегать обсуждения других людей за их спиной',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 60,
    color: '#EC4899',
    type: 'bad',
    tags: ['Отношения', 'Духовность'],
  },
  {
    title: 'Не брать кредиты',
    description: 'Избегать кредитов и жить по средствам',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Финансы',
    targetDays: 90,
    color: '#10B981',
    popular: true,
    type: 'bad',
    tags: ['Финансы'],
  },
  {
    title: 'Не покупать импульсивно',
    description: 'Не совершать покупки под влиянием эмоций',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Финансы',
    targetDays: 60,
    color: '#F59E0B',
    popular: true,
    type: 'bad',
    tags: ['Финансы'],
  },
  {
    title: 'Не работать в выходные',
    description: 'Полностью отдыхать в выходные дни',
    frequency: 'weekly',
    timeOfDay: '',
    category: 'Карьера',
    targetDays: 60,
    color: '#EF4444',
    type: 'bad',
    tags: ['Карьера', 'Ментальное здоровье'],
  },
  {
    title: 'Не брать на себя слишком много',
    description: 'Не перегружать себя задачами и обязательствами',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Ментальное здоровье',
    targetDays: 60,
    color: '#F59E0B',
    type: 'bad',
    tags: ['Ментальное здоровье', 'Продуктивность'],
  },
  {
    title: 'Не сравнивать себя с другими',
    description: 'Фокусироваться на собственном развитии, а не на сравнении',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Ментальное здоровье',
    targetDays: 90,
    color: '#8B5CF6',
    type: 'bad',
    tags: ['Ментальное здоровье'],
  },
  {
    title: 'Не откладывать визит к врачу',
    description: 'Своевременно обращаться к врачу при проблемах со здоровьем',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Здоровье',
    targetDays: 60,
    color: '#EF4444',
    type: 'bad',
    tags: ['Здоровье'],
  },
  {
    title: 'Не забывать про близких',
    description: 'Регулярно звонить и встречаться с семьей и друзьями',
    frequency: 'daily',
    timeOfDay: '',
    category: 'Отношения',
    targetDays: 60,
    color: '#EC4899',
    type: 'bad',
    tags: ['Отношения'],
  },
];

// Переводы шаблонов
const templateTranslations: Record<string, { title: string; description?: string; category: string; tags?: string[] }> = {
  // Good habits
  'Утренняя зарядка': { title: 'Morning Exercise', description: 'Do morning exercises every day for energy and health', category: 'Fitness', tags: ['Fitness', 'Health'] },
  'Чтение книг': { title: 'Reading Books', description: 'Read at least 20 minutes a day for self-development', category: 'Personal Development', tags: ['Personal Development', 'Education'] },
  'Медитация': { title: 'Meditation', description: 'Practice meditation daily for mental clarity', category: 'Mental Health', tags: ['Mental Health', 'Spirituality'] },
  'Уделить время себе': { title: 'Take Time for Yourself', description: 'Set aside time daily for rest and recovery', category: 'Mental Health', tags: ['Mental Health', 'Personal Development'] },
  'Пить воду': { title: 'Drink Water', description: 'Drink enough water throughout the day', category: 'Health', tags: ['Health', 'Nutrition'] },
  'Не есть на ночь': { title: 'No Eating at Night', description: 'Avoid eating before bedtime', category: 'Health', tags: ['Health', 'Nutrition'] },
  'Зарядка': { title: 'Exercise', description: 'Daily physical exercise', category: 'Fitness', tags: ['Fitness', 'Health'] },
  'Прогулка': { title: 'Walk', description: 'Take a daily walk', category: 'Fitness', tags: ['Fitness', 'Health'] },
  'Планирование дня': { title: 'Day Planning', description: 'Plan your day in advance', category: 'Productivity', tags: ['Productivity', 'Career'] },
  // Bad habits
  'Не курить': { title: 'No Smoking', description: 'Quit smoking for better health', category: 'Health', tags: ['Mental Health'] },
  'Не употреблять алкоголь': { title: 'No Alcohol', description: 'Avoid alcohol for better health and productivity', category: 'Health', tags: ['Mental Health', 'Spirituality'] },
  'Не прокрастинировать': { title: 'No Procrastination', description: 'Avoid putting off important tasks', category: 'Productivity', tags: ['Productivity', 'Career'] },
  'Не проверять соцсети утром': { title: 'No Social Media in the Morning', description: 'Don\'t spend time on social media in the first hour after waking up', category: 'Productivity', tags: ['Productivity', 'Mental Health'] },
  'Не есть после 19:00': { title: 'No Eating After 7 PM', description: 'Avoid eating in the evening for healthy sleep', category: 'Health', tags: ['Nutrition'] },
  'Не тратить деньги импульсивно': { title: 'No Impulse Spending', description: 'Avoid unplanned purchases', category: 'Finance', tags: ['Finance'] },
  'Не критиковать других': { title: 'No Criticizing Others', description: 'Avoid negative judgments about other people', category: 'Relationships', tags: ['Relationships', 'Spirituality'] },
  'Не откладывать сон': { title: 'No Delaying Sleep', description: 'Go to bed on time, don\'t delay', category: 'Health', tags: ['Mental Health'] },
  'Не осуждать других': { title: 'No Judging Others', description: 'Refrain from judging other people', category: 'Spirituality', tags: ['Spirituality', 'Relationships'] },
  'Не гневаться': { title: 'No Anger', description: 'Control anger and irritation', category: 'Spirituality', tags: ['Spirituality', 'Mental Health'] },
  'Не сквернословить': { title: 'No Swearing', description: 'Avoid using profanity', category: 'Spirituality', tags: ['Spirituality', 'Relationships'] },
  'Не завидовать': { title: 'No Envy', description: 'Get rid of envy towards other people', category: 'Spirituality', tags: ['Spirituality', 'Mental Health'] },
  'Не есть фастфуд': { title: 'No Fast Food', description: 'Avoid unhealthy fast food for health', category: 'Health', tags: ['Nutrition'] },
  'Не грызть ногти': { title: 'No Nail Biting', description: 'Get rid of nail biting habit', category: 'Health', tags: ['Mental Health'] },
  'Не сутулиться': { title: 'No Slouching', description: 'Watch your posture and don\'t slouch', category: 'Health', tags: ['Sport'] },
  'Не перебивать собеседника': { title: 'No Interrupting', description: 'Listen to the end without interrupting', category: 'Relationships', tags: ['Relationships'] },
  'Не жаловаться': { title: 'No Complaining', description: 'Avoid negative complaints and whining', category: 'Personal Development', tags: ['Mental Health', 'Relationships'] },
  'Не смотреть телевизор перед сном': { title: 'No TV Before Bed', description: 'Avoid watching TV an hour before sleep', category: 'Health', tags: ['Mental Health'] },
  'Не пить кофе после обеда': { title: 'No Coffee After Lunch', description: 'Avoid caffeine in the afternoon for better sleep', category: 'Health', tags: ['Nutrition', 'Mental Health'] },
  'Не использовать телефон за рулём': { title: 'No Phone While Driving', description: 'Safe driving without phone distractions', category: 'Health', tags: ['Mental Health'] },
  'Не оставлять дела на последний момент': { title: 'No Last-Minute Tasks', description: 'Avoid rushing and complete tasks in advance', category: 'Productivity', tags: ['Productivity', 'Career'] },
  'Не есть сладкое': { title: 'No Sweets', description: 'Avoid or limit sweets consumption', category: 'Health', tags: ['Nutrition'] },
  'Не проводить время в соцсетях перед сном': { title: 'No Social Media Before Bed', description: 'Avoid social media an hour before sleep for better rest', category: 'Health', tags: ['Mental Health'] },
  'Не брать работу на дом': { title: 'No Work at Home', description: 'Separate work and personal time', category: 'Career', tags: ['Career', 'Mental Health'] },
  'Не реагировать на провокации': { title: 'No Reacting to Provocations', description: 'Stay calm in conflict situations', category: 'Relationships', tags: ['Relationships', 'Mental Health'] },
  'Не использовать телефон в постели': { title: 'No Phone in Bed', description: 'Don\'t take phone to bed for better sleep quality', category: 'Health', tags: ['Mental Health'] },
  'Не переедать': { title: 'No Overeating', description: 'Control portion sizes and avoid eating until feeling heavy', category: 'Health', tags: ['Nutrition', 'Health'] },
  'Не пить газировку': { title: 'No Soda', description: 'Replace carbonated drinks with water and tea', category: 'Health', tags: ['Nutrition', 'Health'] },
  'Не опаздывать': { title: 'No Being Late', description: 'Arrive on time for meetings and events', category: 'Productivity', tags: ['Productivity', 'Career'] },
  'Не откладывать важные дела': { title: 'No Delaying Important Tasks', description: 'Complete important tasks immediately, don\'t put off', category: 'Productivity', tags: ['Productivity', 'Career'] },
  'Не тратить время впустую': { title: 'No Wasting Time', description: 'Use time productively, avoid aimless time-wasting', category: 'Productivity', tags: ['Productivity'] },
  'Не сплетничать': { title: 'No Gossiping', description: 'Avoid discussing other people behind their backs', category: 'Relationships', tags: ['Relationships', 'Spirituality'] },
  'Не брать кредиты': { title: 'No Taking Loans', description: 'Avoid loans and live within your means', category: 'Finance', tags: ['Finance'] },
  'Не покупать импульсивно': { title: 'No Impulse Buying', description: 'Don\'t make purchases under emotional influence', category: 'Finance', tags: ['Finance'] },
  'Не работать в выходные': { title: 'No Work on Weekends', description: 'Fully rest on weekends', category: 'Career', tags: ['Career', 'Mental Health'] },
  'Не брать на себя слишком много': { title: 'No Overcommitting', description: 'Don\'t overload yourself with tasks and obligations', category: 'Mental Health', tags: ['Mental Health', 'Productivity'] },
  'Не сравнивать себя с другими': { title: 'No Comparing Yourself to Others', description: 'Focus on your own development, not comparison', category: 'Mental Health', tags: ['Mental Health'] },
  'Не откладывать визит к врачу': { title: 'No Delaying Doctor Visits', description: 'Seek medical attention promptly when health issues arise', category: 'Health', tags: ['Health'] },
  'Не забывать про близких': { title: 'No Forgetting Loved Ones', description: 'Regularly call and meet with family and friends', category: 'Relationships', tags: ['Relationships'] },
  // Additional good habits
  'Тренировка': { title: 'Workout', description: 'Regular physical exercise to maintain fitness', category: 'Fitness', tags: ['Sport', 'Mental Health'] },
  'Откладывать деньги': { title: 'Save Money', description: 'Save 10% of income every month', category: 'Finance', tags: ['Finance'] },
  'Звонок близким': { title: 'Call Loved Ones', description: 'Stay in touch with family and friends', category: 'Relationships', tags: ['Relationships'] },
  'Творческое хобби': { title: 'Creative Hobby', description: 'Engage in creative activities', category: 'Creativity', tags: ['Creativity', 'Mental Health'] },
  'Изучение нового навыка': { title: 'Learn New Skill', description: 'Learn something new every day', category: 'Education', tags: ['Education', 'Personal Development'] },
  'Практика благодарности': { title: 'Practice Gratitude', description: 'Express gratitude daily', category: 'Mental Health', tags: ['Mental Health', 'Spirituality'] },
  'Йога': { title: 'Yoga', description: 'Practice yoga for flexibility and peace', category: 'Fitness', tags: ['Fitness', 'Mental Health'] },
  'Изучение языка': { title: 'Learn Language', description: 'Study a foreign language daily', category: 'Education', tags: ['Education', 'Personal Development'] },
  'Прогулка на свежем воздухе': { title: 'Walk Outdoors', description: 'Take a walk in fresh air', category: 'Fitness', tags: ['Fitness', 'Health'] },
  'Ведение дневника': { title: 'Journaling', description: 'Write in a journal daily', category: 'Personal Development', tags: ['Personal Development', 'Mental Health'] },
  'Растяжка': { title: 'Stretching', description: 'Do stretching exercises', category: 'Fitness', tags: ['Fitness', 'Health'] },
  'Здоровый завтрак': { title: 'Healthy Breakfast', description: 'Eat a healthy breakfast every morning', category: 'Health', tags: ['Nutrition', 'Health'] },
  'Техника Помодоро': { title: 'Pomodoro Technique', description: 'Use Pomodoro technique for productivity', category: 'Productivity', tags: ['Productivity', 'Career'] },
  'Уборка дома': { title: 'House Cleaning', description: 'Keep your home clean and organized', category: 'Personal Development', tags: ['Personal Development'] },
  'Контрастный душ': { title: 'Contrast Shower', description: 'Take contrast showers for health', category: 'Health', tags: ['Health'] },
  'Чтение профессиональной литературы': { title: 'Read Professional Literature', description: 'Read professional books and articles', category: 'Education', tags: ['Education', 'Career'] },
  'Нетворкинг': { title: 'Networking', description: 'Build professional connections', category: 'Career', tags: ['Career', 'Relationships'] },
  'Волонтёрство': { title: 'Volunteering', description: 'Volunteer regularly', category: 'Relationships', tags: ['Relationships', 'Spirituality'] },
  'Семейный ужин': { title: 'Family Dinner', description: 'Have dinner with family', category: 'Relationships', tags: ['Relationships'] },
  'Планирование бюджета': { title: 'Budget Planning', description: 'Plan your budget monthly', category: 'Finance', tags: ['Finance'] },
  'Благотворительность': { title: 'Charity', description: 'Weekly help to those in need or donation', category: 'Spirituality', tags: ['Spirituality', 'Relationships', 'Finance'] },
};

// Функция для перевода шаблонов
const translateTemplates = (templates: HabitTemplate[], language: string): HabitTemplate[] => {
  if (language === 'ru') return templates;
  
  return templates.map(template => {
    const translation = templateTranslations[template.title];
    if (!translation) return template;
    
    return {
      ...template,
      title: translation.title,
      description: translation.description || template.description,
      category: translation.category,
      tags: translation.tags || template.tags,
    };
  });
};

// Сортировка шаблонов: самые важные привычки всегда на первом месте
const sortTemplates = (templates: HabitTemplate[]): HabitTemplate[] => {
  return [...templates].sort((a, b) => {
    // Приоритет 1: Самые важные привычки (всегда на самом верху)
    const mostImportantTitles = [
      'Утренняя зарядка',
      'Чтение книг', 
      'Медитация',
      'Уделить время себе',
      'Пить воду',
      'Не есть на ночь',
      'Не использовать телефон в постели',
      'Зарядка',
      'Прогулка',
      'Планирование дня',
      'Не курить',
      'Не употреблять алкоголь',
      'Не прокрастинировать',
      'Не откладывать сон',
      'Не проводить время в соцсетях перед сном',
      'Не есть фастфуд',
      'Не переедать',
      'Не грызть ногти',
      'Не сутулиться',
      'Не жаловаться',
      'Не завидовать',
      'Не гневаться',
      'Не сквернословить',
      'Не опаздывать',
      'Не откладывать важные дела',
      'Не брать кредиты',
      'Не покупать импульсивно'
    ];
    
    // Если одна из привычек в списке самых важных, а другая нет
    const aIsMostImportant = mostImportantTitles.includes(a.title);
    const bIsMostImportant = mostImportantTitles.includes(b.title);
    
    if (aIsMostImportant && !bIsMostImportant) return -1; // a выше
    if (!aIsMostImportant && bIsMostImportant) return 1;  // b выше
    
    // Если обе в списке самых важных, сортируем по порядку в списке
    if (aIsMostImportant && bIsMostImportant) {
      return mostImportantTitles.indexOf(a.title) - mostImportantTitles.indexOf(b.title);
    }
    
    // Приоритет 2: Популярные привычки (для остальных)
    if (a.popular && !b.popular) return -1;
    if (!a.popular && b.popular) return 1;
    
    // Приоритет 3: По категориям
    const getCategoryPriority = (template: HabitTemplate): number => {
      const categoryPriority = {
        'Здоровье': 1,
        'Спорт': 1,
        'Фитнес': 1,
        'Ментальное здоровье': 1,
        'Духовность': 2,
        'Продуктивность': 3,
        'Обучение': 3,
        'Финансы': 4,
        'Отношения': 4,
        'Карьера': 5,
        'Творчество': 6
      };
      
      return categoryPriority[template.category as keyof typeof categoryPriority] || 7;
    };
    
    const categoryPriorityA = getCategoryPriority(a);
    const categoryPriorityB = getCategoryPriority(b);
    
    if (categoryPriorityA !== categoryPriorityB) {
      return categoryPriorityA - categoryPriorityB;
    }
    
    // Приоритет 4: По алфавиту
    return a.title.localeCompare(b.title);
  });
};

function HabitTemplates({
  onSelect,
  onClose,
  onCreateCustom,
  existingHabits = [],
}: HabitTemplatesProps) {
  const { deviceType } = useDevice();
  const { language } = useLanguage();
  const isMobile = deviceType === 'mobile';
  const [activeTab, setActiveTab] = useState<'good' | 'bad'>('good');
  const [searchQuery, setSearchQuery] = useState('');

  // Сортируем и переводим шаблоны
  const sortedGoodTemplates = useMemo(() => {
    const sorted = sortTemplates(goodHabitTemplates);
    const translated = translateTemplates(sorted, language);
    return translated.slice(0, MAX_GOOD_HABIT_TEMPLATES);
  }, [language]);

  const sortedBadTemplates = useMemo(() => {
    const sorted = sortTemplates(badHabitTemplates);
    return translateTemplates(sorted, language);
  }, [language]);

  const renderIcon = (category: string) => {
    const normalizedCategory: HabitCategory =
      category === 'Ментальное здоровье' ? 'Личное развитие' : (category as HabitCategory);
    const IconComponent = habitIcons[normalizedCategory];
    return IconComponent ? (
      <IconComponent className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 md:h-5 md:w-5" />
    ) : null;
  };

  // Check if a template already exists as a habit
  const isTemplateCreated = (template: HabitTemplate): boolean => {
    return existingHabits.some(
      (habit) => habit.title.toLowerCase() === template.title.toLowerCase()
    );
  };

  // Filter templates based on search query
  const filterTemplatesBySearch = (
    templates: HabitTemplate[]
  ): HabitTemplate[] => {
    if (!searchQuery.trim()) return templates;

    const query = searchQuery.toLowerCase().trim();
    return templates.filter(
      (template) =>
        template.title.toLowerCase().includes(query) ||
        (template.description && template.description.toLowerCase().includes(query)) ||
        (template.tags && template.tags.some(tag => tag.toLowerCase().includes(query))) ||
        template.category.toLowerCase().includes(query)
    );
  };

  // Get filtered templates
  const filteredGoodTemplates = filterTemplatesBySearch(sortedGoodTemplates);
  const filteredBadTemplates = filterTemplatesBySearch(sortedBadTemplates);

  // Get tag background color for template tags
  const getTemplateTagColor = (tag: string) => {
    if (tag === 'Спорт')
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
    else if (tag === 'Ментальное здоровье')
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
    else if (tag === 'Духовность')
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
    else if (tag === 'Питание')
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
    else if (tag === 'Продуктивность')
      return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
    else if (tag === 'Финансы')
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
    else if (tag === 'Отношения')
      return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300';
    else if (tag === 'Образование')
      return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300';
    else if (tag === 'Карьера')
      return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300';
    else if (tag === 'Творчество')
      return 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300';
    else return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-[9999] bg-transparent"
        onClick={onClose}
        style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
      />

      {/* Modal Container */}
      <div 
        className={`fixed inset-0 z-[10000] flex ${isMobile ? 'items-stretch justify-stretch p-0' : 'items-center justify-center bg-black/50 p-3'}`}
        style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
        onClick={onClose}
      >

        {/* Modal — те же размеры и оболочка, что у SettingsModal (max-w 900px, max-h 640px, dvh-4rem) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className={`habit-template-dialog relative isolate flex min-h-0 w-full flex-col overflow-hidden ${
            isMobile
              ? 'max-h-[100dvh] max-w-full flex-1 rounded-none border-0 bg-white shadow-none dark:bg-gray-900'
              : 'h-[calc(100dvh-5rem)] max-h-[680px] w-full max-w-[920px] rounded-2xl border-[0.5px] border-gray-200 bg-gray-50 shadow-2xl dark:border-gray-700 dark:bg-gray-900'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className={`shrink-0 bg-white dark:bg-gray-900/40 border-b border-gray-200 dark:border-gray-700 ${
            isMobile ? 'p-3' : 'p-3 sm:p-4 md:p-5'
          }`}>
            {isMobile ? (
              <div className="grid grid-cols-[2.5rem_1fr_2.5rem] items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  aria-label={language === 'ru' ? 'Назад' : 'Back'}
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <h2 className="min-w-0 truncate text-center text-base font-semibold text-gray-900 dark:text-white">
                  {language === 'ru' ? 'Новая привычка' : 'New habit'}
                </h2>
                <span className="inline-block w-10 shrink-0" aria-hidden />
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white sm:text-lg md:text-xl">
                  {language === 'ru' ? 'Новая привычка' : 'New habit'}
                </h2>
              </div>
            )}
          </div>

          {/* Content Container */}
          <div
            className={`scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800 min-h-0 flex-1 overflow-y-auto`}
          >
            <div className={isMobile ? 'p-2 min-[400px]:p-2.5' : 'p-5'}>
              {/* Search */}
              <div className="mb-2 sm:mb-3 md:mb-4">
                <div className="relative">
                  <Search className={`absolute text-gray-400 dark:text-gray-500 ${
                    isMobile
                      ? 'left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 min-[400px]:h-4 min-[400px]:w-4'
                      : 'left-3 top-1/2 h-4 w-4 -translate-y-1/2 md:left-4 md:h-[1.125rem] md:w-[1.125rem]'
                  }`} />
                  <input
                    type="text"
                    placeholder={language === 'ru' ? 'Поиск...' : 'Search...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full rounded-lg border border-gray-300 bg-gray-50 text-gray-900 transition-all placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:border-blue-600 ${
                      isMobile
                        ? 'min-h-11 py-2 pl-9 pr-3 text-base'
                        : 'py-2 pl-10 pr-3 text-sm md:py-2.5 md:pl-11 md:text-base'
                    }`}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className={`absolute text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300 ${
                        isMobile ? 'right-2.5 top-1/2 -translate-y-1/2' : 'right-3 top-1/2 -translate-y-1/2 md:right-4'
                      }`}
                    >
                      <X className="h-3.5 w-3.5 md:h-4 md:w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Tabs */}
              <div className="mb-3 flex gap-1.5 min-[400px]:gap-2 sm:mb-4 md:mb-5">
                <button
                  onClick={() => setActiveTab('good')}
                  className={`relative flex-1 overflow-hidden rounded-lg min-h-11 px-3 py-2 text-sm font-medium transition-colors sm:text-base md:px-4 ${
                    activeTab === 'good'
                      ? 'bg-[#4169FF] text-white shadow-md hover:bg-blue-700'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {activeTab === 'good' && (
                    <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                  )}
                  <span className="relative z-10">{language === 'ru' ? 'Полезные привычки' : 'Good Habits'}</span>
                </button>
                <button
                  onClick={() => setActiveTab('bad')}
                  className={`relative flex-1 overflow-hidden rounded-lg min-h-11 px-3 py-2 text-sm font-medium transition-colors sm:text-base md:px-4 ${
                    activeTab === 'bad'
                      ? 'bg-red-500 text-white shadow-md hover:bg-red-600'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {activeTab === 'bad' && (
                    <div className="pointer-events-none absolute inset-0 z-0 rounded-lg bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"></div>
                  )}
                  <span className="relative z-10">{language === 'ru' ? 'Избавление от плохих' : 'Bad Habits'}</span>
                </button>
              </div>

          {/* Good habits templates */}
          {activeTab === 'good' && (
            <div className="mb-6">
              {searchQuery && (
                <div className="mb-2 text-[11px] text-gray-600 dark:text-gray-400 min-[400px]:text-xs md:mb-2.5 md:text-sm">
                  {language === 'ru' 
                    ? `Найдено ${filteredGoodTemplates.length} из ${sortedGoodTemplates.length} полезных привычек`
                    : `Found ${filteredGoodTemplates.length} of ${sortedGoodTemplates.length} good habits`}
                </div>
              )}
              <div className="grid grid-cols-1 gap-1.5 min-[400px]:gap-2 sm:gap-2.5 md:grid-cols-2 md:gap-3 lg:grid-cols-3 lg:gap-3.5">
                {filteredGoodTemplates.map((template, index) => {
                  const isCreated = isTemplateCreated(template);
                  return (
                    <div
                      key={`good-${index}`}
                      onClick={() => !isCreated && onSelect(template)}
                      className={`relative rounded-lg border transition-colors sm:rounded-xl ${
                        isMobile
                          ? 'p-2 min-[400px]:p-2.5'
                          : 'p-2.5 sm:p-3 md:p-3.5 lg:p-4'
                      } ${
                        isCreated
                          ? 'border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700/50 cursor-default opacity-60'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer'
                      }`}
                    >
                      {isCreated && (
                        <div className="absolute right-1.5 top-1.5 rounded-lg bg-green-500 p-0.5 text-white sm:right-2 sm:top-2 sm:p-1 md:p-1.5">
                          <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                        </div>
                      )}
                      <div
                        className={`flex items-center gap-1 sm:gap-1.5 md:gap-2 ${
                          isMobile ? 'mb-0' : 'mb-1 sm:mb-1.5 md:mb-2'
                        }`}
                      >
                        <div className="rounded-md bg-blue-100 p-0.5 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 sm:rounded-lg sm:p-1 md:p-1.5">
                          {renderIcon(template.category)}
                        </div>
                        <h4
                            className={`min-w-0 flex-1 font-medium leading-snug ${
                            isMobile
                              ? 'text-sm'
                              : 'text-base'
                          } ${isCreated ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}
                        >
                          {template.title}
                        </h4>
                      </div>
                      {!isMobile && template.description && (
                        <p className="mb-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:mb-1.5">
                          {template.description}
                        </p>
                      )}
                      {!isMobile && (
                        <div className="flex flex-wrap items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400 sm:gap-1.5 sm:text-xs md:gap-2 md:text-sm">
                          <span className="rounded-md bg-gray-100 px-1 py-0.5 dark:bg-gray-700 sm:px-1.5 md:px-2">
                            {template.frequency === 'daily' 
                              ? (language === 'ru' ? 'Ежедневно' : 'Daily')
                              : (language === 'ru' ? 'Еженедельно' : 'Weekly')}
                          </span>
                          {template.timeOfDay && (
                            <span className="rounded-md bg-gray-100 px-1 py-0.5 dark:bg-gray-700 sm:px-1.5 md:px-2">
                              {template.timeOfDay}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {filteredGoodTemplates.length === 0 && (
                <div className="text-center py-4 text-xs text-gray-500 dark:text-gray-400">
                  {searchQuery 
                    ? (language === 'ru' ? `Не найдено привычек по запросу "${searchQuery}"` : `No habits found for "${searchQuery}"`)
                    : (language === 'ru' ? 'Нет привычек, соответствующих выбранным тегам' : 'No habits matching selected tags')
                  }
                </div>
              )}
            </div>
          )}

          {/* Bad habits templates */}
          {activeTab === 'bad' && (
            <div>
              {searchQuery && (
                <div className="mb-2 text-[11px] text-gray-600 dark:text-gray-400 min-[400px]:text-xs md:mb-2.5 md:text-sm">
                  {language === 'ru'
                    ? `Найдено ${filteredBadTemplates.length} из ${sortedBadTemplates.length} привычек для избавления`
                    : `Found ${filteredBadTemplates.length} of ${sortedBadTemplates.length} bad habits`}
                </div>
              )}
              <div className="grid grid-cols-1 gap-1.5 min-[400px]:gap-2 sm:gap-2.5 md:grid-cols-2 md:gap-3 lg:grid-cols-3 lg:gap-3.5">
                {filteredBadTemplates.map((template, index) => {
                  const isCreated = isTemplateCreated(template);
                  return (
                    <div
                      key={`bad-${index}`}
                      onClick={() => !isCreated && onSelect(template)}
                      className={`relative rounded-lg border transition-colors sm:rounded-xl ${
                        isMobile
                          ? 'p-2 min-[400px]:p-2.5'
                          : 'p-2.5 sm:p-3 md:p-3.5 lg:p-4'
                      } ${
                        isCreated
                          ? 'border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700/50 cursor-default opacity-60'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer'
                      }`}
                    >
                      {isCreated && (
                        <div className="absolute right-1.5 top-1.5 rounded-lg bg-green-500 p-0.5 text-white sm:right-2 sm:top-2 sm:p-1 md:p-1.5">
                          <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                        </div>
                      )}
                      <div
                        className={`flex items-center gap-1 sm:gap-1.5 md:gap-2 ${
                          isMobile ? 'mb-0' : 'mb-1 sm:mb-1.5 md:mb-2'
                        }`}
                      >
                        <div className="rounded-md bg-red-100 p-0.5 text-red-600 dark:bg-red-900/30 dark:text-red-400 sm:rounded-lg sm:p-1 md:p-1.5">
                          {renderIcon(template.category)}
                        </div>
                        <h4
                          className={`min-w-0 flex-1 font-medium leading-snug ${
                            isMobile
                              ? 'text-sm'
                              : 'text-base'
                          } ${isCreated ? 'text-gray-500 dark:text-gray-400' : 'text-gray-900 dark:text-white'}`}
                        >
                          {template.title}
                        </h4>
                      </div>
                      {!isMobile && template.description && (
                        <p className="mb-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400 sm:mb-1.5">
                          {template.description}
                        </p>
                      )}
                      {!isMobile && (
                        <div className="flex flex-wrap items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400 sm:gap-1.5 sm:text-xs md:gap-2 md:text-sm">
                          <span className="rounded-md bg-gray-100 px-1 py-0.5 dark:bg-gray-700 sm:px-1.5 md:px-2">
                            {template.frequency === 'daily' 
                              ? (language === 'ru' ? 'Ежедневно' : 'Daily')
                              : (language === 'ru' ? 'Еженедельно' : 'Weekly')}
                          </span>
                          {template.timeOfDay && (
                            <span className="rounded-md bg-gray-100 px-1 py-0.5 dark:bg-gray-700 sm:px-1.5 md:px-2">
                              {template.timeOfDay}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {filteredBadTemplates.length === 0 && (
                <div className="text-center py-4 text-xs text-gray-500 dark:text-gray-400">
                  {searchQuery 
                    ? (language === 'ru' ? `Не найдено привычек по запросу "${searchQuery}"` : `No habits found for "${searchQuery}"`)
                    : (language === 'ru' ? 'Нет привычек, соответствующих выбранным тегам' : 'No habits matching selected tags')
                  }
                </div>
              )}
            </div>
          )}

          </div>
        </div>

          {onCreateCustom && (
            <div
              className={`shrink-0 border-t border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/40 ${
                isMobile
                  ? 'p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]'
                  : 'p-3 sm:p-4 md:p-5'
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCreateCustom();
                }}
                className={`relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold text-white shadow-md transition-colors hover:bg-blue-700 bg-[#4169FF] ${
                  isMobile ? 'py-2.5 text-sm' : 'py-2.5 text-sm sm:py-3 sm:text-base'
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-0 z-0 rounded-xl bg-gradient-to-tr from-white/0 to-white opacity-30 mix-blend-hard-light"
                  aria-hidden
                />
                <PenLine className="relative z-10 h-4 w-4 shrink-0 opacity-90" aria-hidden />
                <span className="relative z-10">
                  {language === 'ru' ? 'Своя привычка' : 'Custom habit'}
                </span>
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}

export default HabitTemplates;
