import type { Habit } from '../types/habit';
import { getLocalDateString, normalizeToLocalDateKey, parseLocalDateFromKey } from './date';

// Определяем типы для расписания привычек
export type WeekDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type HabitSchedule = {
  frequency: 'daily' | 'weekly' | 'monthly' | 'custom';
  startDate: string;
  endDate?: string;
  weekDays?: WeekDay[];
  monthDays?: number[];
  specificDates?: string[];
  excludeDates?: string[];
  timeOfDay?: string[];
};

export function isHabitScheduledForDate(schedule: HabitSchedule, date: string): boolean {
  if (!schedule) return true; // По умолчанию привычка выполняется каждый день

  const targetDate = parseLocalDateFromKey(normalizeToLocalDateKey(date));
  const startDate = parseLocalDateFromKey(normalizeToLocalDateKey(schedule.startDate));
  
  // Проверяем, что дата находится в пределах периода привычки
  if (targetDate < startDate) return false;
  if (schedule.endDate && targetDate > parseLocalDateFromKey(normalizeToLocalDateKey(schedule.endDate))) return false;

  // Проверяем исключенные даты
  if (schedule.excludeDates?.includes(date)) return false;

  switch (schedule.frequency) {
    case 'daily':
      return true;

    case 'weekly': {
      if (!schedule.weekDays?.length) return false;
      
      // Получаем день недели (0-6, где 0 - воскресенье)
      const weekDay = targetDate.getDay();
      // Преобразуем в нашу систему (mon, tue, etc.)
      const weekDayMap: Record<number, WeekDay> = {
        0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat'
      };
      const currentWeekDay = weekDayMap[weekDay];
      return schedule.weekDays.includes(currentWeekDay);
    }

    case 'monthly': {
      if (!schedule.monthDays?.length) return false;
      const dayOfMonth = targetDate.getDate();
      return schedule.monthDays.includes(dayOfMonth);
    }

    case 'custom': {
      if (!schedule.specificDates?.length) return false;
      return schedule.specificDates.includes(normalizeToLocalDateKey(date));
    }

    default:
      return false;
  }
}

export function getNextOccurrence(schedule: HabitSchedule, fromDate: string = getLocalDateString(new Date())): string | null {
  if (!schedule) return fromDate;

  const startDate = parseLocalDateFromKey(normalizeToLocalDateKey(fromDate));
  const scheduleStart = parseLocalDateFromKey(normalizeToLocalDateKey(schedule.startDate));
  const effectiveStart = new Date(Math.max(startDate.getTime(), scheduleStart.getTime()));
  const endDate = schedule.endDate 
    ? parseLocalDateFromKey(normalizeToLocalDateKey(schedule.endDate)) 
    : new Date(effectiveStart.getTime() + 365 * 24 * 60 * 60 * 1000);
  
  let currentDate = new Date(effectiveStart);
  let attempts = 0;
  const maxAttempts = 366; // Максимум на год вперед

  while (currentDate <= endDate && attempts < maxAttempts) {
    const dateString = getLocalDateString(currentDate);
    if (isHabitScheduledForDate(schedule, dateString)) {
      return dateString;
    }
    currentDate.setDate(currentDate.getDate() + 1);
    attempts++;
  }
  
  return null;
}

export function getScheduleDescription(schedule: HabitSchedule): string {
  if (!schedule) return 'Ежедневно';

  const weekDayNames = {
    mon: 'Понедельник',
    tue: 'Вторник',
    wed: 'Среда',
    thu: 'Четверг',
    fri: 'Пятница',
    sat: 'Суббота',
    sun: 'Воскресенье'
  };

  switch (schedule.frequency) {
    case 'daily':
      return 'Ежедневно';
    
    case 'weekly': {
      if (!schedule.weekDays?.length) return 'Не выбраны дни недели';
      if (schedule.weekDays.length === 7) return 'Ежедневно';
      return schedule.weekDays
        .map(day => weekDayNames[day])
        .join(', ');
    }
    
    case 'monthly': {
      if (!schedule.monthDays?.length) return 'Не выбраны дни месяца';
      const days = schedule.monthDays
        .sort((a, b) => a - b)
        .map(day => {
          if (day === 1) return '1-е';
          if (day === 2) return '2-е';
          if (day === 3) return '3-е';
          return `${day}-е`;
        })
        .join(', ');
      return `${days} число каждого месяца`;
    }
    
    case 'custom': {
      if (!schedule.specificDates?.length) return 'Не выбраны даты';
      if (schedule.specificDates.length === 1) {
        return `Только ${new Date(schedule.specificDates[0]).toLocaleDateString('ru-RU')}`;
      }
      return `${schedule.specificDates.length} выбранных дат`;
    }
    
    default:
      return 'Неизвестный график';
  }
}

/**
 * Рассчитывает правильный прогресс привычки с учетом её частоты
 * Прогресс считается от общего количества необходимых отметок
 */
export function calculateHabitProgress(habit: Habit): number {
  if (!habit.targetDays || habit.targetDays <= 0) return 0;

  const completionDates = habit.completionDates || [];
  const uniqueCompletions = new Set(completionDates.map((d) => normalizeToLocalDateKey(d))).size;

  // Для ежедневных привычек: прогресс = уникальные дни с отметкой / целевые дни
  if (habit.frequency === 'daily') {
    const progress = Math.round((uniqueCompletions / habit.targetDays) * 100);
    return Math.min(100, Math.max(0, progress));
  }

  // Для еженедельных привычек: прогресс = уникальные дни с отметкой / целевые дни
  if (habit.frequency === 'weekly') {
    const progress = Math.round((uniqueCompletions / habit.targetDays) * 100);
    return Math.min(100, Math.max(0, progress));
  }

  return 0;
}

/**
 * Рассчитывает общее количество ожидаемых выполнений привычки
 * Возвращает целевое количество отметок для завершения привычки
 */
export function getExpectedHabitOccurrences(habit: Habit): number {
  if (!habit.targetDays || habit.targetDays <= 0) return 0;
  
  // Для ежедневных привычек: ожидаемые выполнения = целевые дни
  if (habit.frequency === 'daily') {
    console.log('🔍 Ожидаемые выполнения ежедневной привычки:', {
      habitTitle: habit.title,
      targetDays: habit.targetDays,
      expectedOccurrences: habit.targetDays
    });
    
    return habit.targetDays;
  }
  
  // Для еженедельных привычек: ожидаемые выполнения = целевые дни (каждая отметка = 1 день)
  if (habit.frequency === 'weekly') {
    console.log('🔍 Ожидаемые выполнения еженедельной привычки:', {
      habitTitle: habit.title,
      targetDays: habit.targetDays,
      expectedOccurrences: habit.targetDays
    });
    
    return habit.targetDays;
  }
  
  return 0;
}

/**
 * Проверяет, можно ли отметить привычку в указанную дату
 */
export function canMarkHabitOnDate(habit: Habit, date: string): boolean {
  const completionDates = habit.completionDates || [];
  const normDate = normalizeToLocalDateKey(date);
  const normalizedSet = new Set((habit.completionDates || []).map(normalizeToLocalDateKey));
  
  // Проверяем, приостановлена ли привычка в эту дату
  if (habit.paused && habit.pauseStartDate && habit.pauseEndDate) {
    const pauseStart = parseLocalDateFromKey(normalizeToLocalDateKey(habit.pauseStartDate));
    const pauseEnd = parseLocalDateFromKey(normalizeToLocalDateKey(habit.pauseEndDate));
    const targetDate = parseLocalDateFromKey(normDate);
    
    if (targetDate >= pauseStart && targetDate <= pauseEnd) {
      return false; // В период приостановки нельзя отмечать привычку
    }
  }
  
  // Если привычка уже отмечена в эту дату, можно снять отметку
  if (normalizedSet.has(normDate)) {
    return true;
  }
  
  // Для ежедневных привычек можно отмечать каждый день
  if (habit.frequency === 'daily') {
    return true;
  }
  
  // Для еженедельных привычек проверяем, не отмечена ли уже в эту неделю
  if (habit.frequency === 'weekly') {
    const targetDate = parseLocalDateFromKey(normDate);
    const startOfWeek = new Date(targetDate);
    startOfWeek.setDate(targetDate.getDate() - targetDate.getDay() + 1); // Понедельник
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Воскресенье
    
    // Проверяем, есть ли уже отметка в этой неделе
    const hasMarkInThisWeek = completionDates.some(completionDate => {
      const completionDateObj = parseLocalDateFromKey(normalizeToLocalDateKey(completionDate));
      return completionDateObj >= startOfWeek && completionDateObj <= endOfWeek;
    });
    
    return !hasMarkInThisWeek;
  }
  
  return true;
}

/**
 * Получает сообщение о том, почему привычку нельзя отметить
 */
export function getHabitMarkingMessage(habit: Habit, date: string): string | null {
  const completionDates = habit.completionDates || [];
  
  // Если привычка уже отмечена в эту дату, можно снять отметку
  if (completionDates.includes(date)) {
    return null;
  }
  
  // Для еженедельных привычек проверяем, не отмечена ли уже в эту неделю
  if (habit.frequency === 'weekly') {
    const targetDate = new Date(date);
    const startOfWeek = new Date(targetDate);
    startOfWeek.setDate(targetDate.getDate() - targetDate.getDay() + 1); // Понедельник
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Воскресенье
    
    // Проверяем, есть ли уже отметка в этой неделе
    const hasMarkInThisWeek = completionDates.some(completionDate => {
      const completionDateObj = new Date(completionDate);
      return completionDateObj >= startOfWeek && completionDateObj <= endOfWeek;
    });
    
    if (hasMarkInThisWeek) {
      return `Эта еженедельная привычка уже выполнена на эту неделю (${startOfWeek.toLocaleDateString('ru-RU')} - ${endOfWeek.toLocaleDateString('ru-RU')}). Вы можете отметить её снова только на следующей неделе.`;
    }
  }
  
  return null;
}

/**
 * Рассчитывает серию (streak) для привычки с учетом её частоты
 */
export function calculateHabitStreak(habit: Habit): number {
  const completionDates = habit.completionDates || [];
  
  if (completionDates.length === 0) return 0;
  
  // Для ежедневных привычек используем стандартный расчет
  if (habit.frequency === 'daily') {
    const sortedDates = [...completionDates].sort();
    let streak = 1;
    let maxStreak = 1;
    
    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1]);
      const currentDate = new Date(sortedDates[i]);
      const diffInDays = Math.round((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffInDays === 1) {
        streak++;
        maxStreak = Math.max(maxStreak, streak);
      } else {
        streak = 1;
      }
    }
    
    return maxStreak;
  }
  
  // Для еженедельных привычек считаем серию в неделях
  if (habit.frequency === 'weekly') {
    const sortedDates = [...completionDates].sort();
    const weeks = new Set<string>();
    
    // Группируем даты по неделям
    sortedDates.forEach(date => {
      const dateObj = new Date(date);
      const startOfWeek = new Date(dateObj);
      startOfWeek.setDate(dateObj.getDate() - dateObj.getDay() + 1); // Понедельник
      const weekKey = startOfWeek.toISOString().split('T')[0];
      weeks.add(weekKey);
    });
    
    // Сортируем недели
    const sortedWeeks = Array.from(weeks).sort();
    let streak = 1;
    let maxStreak = 1;
    
    for (let i = 1; i < sortedWeeks.length; i++) {
      const prevWeek = new Date(sortedWeeks[i - 1]);
      const currentWeek = new Date(sortedWeeks[i]);
      const diffInWeeks = Math.round((currentWeek.getTime() - prevWeek.getTime()) / (7 * 24 * 60 * 60 * 1000));
      
      if (diffInWeeks === 1) {
        streak++;
        maxStreak = Math.max(maxStreak, streak);
      } else {
        streak = 1;
      }
    }
    
    return maxStreak;
  }
  
  return 0;
}

/**
 * Получает правильное отображение серии для привычки
 */
export function getHabitStreakDisplay(habit: Habit): string {
  const streak = calculateHabitStreak(habit);
  
  if (habit.frequency === 'weekly') {
    if (streak === 1) return '1 неделя подряд';
    if (streak < 5) return `${streak} недели подряд`;
    return `${streak} недель подряд`;
  }
  
  if (streak === 1) return '1 день подряд';
  if (streak < 5) return `${streak} дня подряд`;
  return `${streak} дней подряд`;
}

function getMondayOfWeekContaining(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Текущая серия подряд до «сегодня»: допускается последняя отметка «вчера» (как в HabitList).
 * Не путать с {@link calculateHabitStreak} — там максимальная серия за всё время.
 */
export function calculateCurrentConsecutiveStreak(habit: Habit): number {
  const completionDates = habit.completionDates || [];
  if (!completionDates.length) return 0;

  if (habit.frequency === 'weekly') {
    const mondayKeyOf = (dateStr: string) => {
      const d = parseLocalDateFromKey(normalizeToLocalDateKey(dateStr));
      return getLocalDateString(getMondayOfWeekContaining(d));
    };
    const weekKeys = new Set(completionDates.map(mondayKeyOf));
    const sortedWeeks = [...weekKeys].sort().reverse();
    if (!sortedWeeks.length) return 0;

    const thisMondayKey = getLocalDateString(getMondayOfWeekContaining(new Date()));
    const thisMon = parseLocalDateFromKey(normalizeToLocalDateKey(thisMondayKey));
    const prevMon = new Date(thisMon);
    prevMon.setDate(prevMon.getDate() - 7);
    const lastMondayKey = getLocalDateString(prevMon);

    const top = sortedWeeks[0];
    if (top !== thisMondayKey && top !== lastMondayKey) return 0;

    let streak = 1;
    let current = parseLocalDateFromKey(normalizeToLocalDateKey(sortedWeeks[0]));

    for (let i = 1; i < sortedWeeks.length; i++) {
      const w = parseLocalDateFromKey(normalizeToLocalDateKey(sortedWeeks[i]));
      const diffDays = Math.round((current.getTime() - w.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 7) {
        streak++;
        current = w;
      } else {
        break;
      }
    }
    return streak;
  }

  const sortedDates = completionDates
    .map((dateStr) => parseLocalDateFromKey(normalizeToLocalDateKey(dateStr)))
    .sort((a, b) => b.getTime() - a.getTime());

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let streak = 0;
  let previousDate = today;
  let firstIteration = true;

  for (const date of sortedDates) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((previousDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1 || (firstIteration && diffDays === 0)) {
      streak++;
    } else if (diffDays > 1) {
      break;
    }
    firstIteration = false;
    previousDate = d;
  }

  return streak;
}

/** Текст актуальной серии (см. {@link calculateCurrentConsecutiveStreak}) */
export function getCurrentStreakDisplay(habit: Habit): string {
  const streak = calculateCurrentConsecutiveStreak(habit);
  if (habit.frequency === 'weekly') {
    if (streak === 0) return '0 недель подряд';
    if (streak === 1) return '1 неделя подряд';
    if (streak < 5) return `${streak} недели подряд`;
    return `${streak} недель подряд`;
  }
  if (streak === 0) return '0 дней подряд';
  if (streak === 1) return '1 день подряд';
  if (streak < 5) return `${streak} дня подряд`;
  return `${streak} дней подряд`;
}

/**
 * Проверяет, выполнена ли привычка в указанную дату (с учетом еженедельной логики)
 */
export function isHabitCompletedForDate(habit: Habit, date: string): boolean {
  const completionDates = habit.completionDates || [];
  const normDate = normalizeToLocalDateKey(date);
  const normalizedSet = new Set(completionDates.map(normalizeToLocalDateKey));
  
  // Проверяем, приостановлена ли привычка в эту дату
  if (habit.paused && habit.pauseStartDate && habit.pauseEndDate) {
    const pauseStart = parseLocalDateFromKey(normalizeToLocalDateKey(habit.pauseStartDate));
    const pauseEnd = parseLocalDateFromKey(normalizeToLocalDateKey(habit.pauseEndDate));
    const targetDate = parseLocalDateFromKey(normDate);
    
    if (targetDate >= pauseStart && targetDate <= pauseEnd) {
      return false; // В период приостановки привычка не считается выполненной
    }
  }
  
  // Для ежедневных привычек проверяем точное совпадение даты
  if (habit.frequency === 'daily') {
    return normalizedSet.has(normDate);
  }
  
  // Для еженедельных привычек проверяем, выполнена ли привычка в эту неделю
  if (habit.frequency === 'weekly') {
    const targetDate = parseLocalDateFromKey(normDate);
    const startOfWeek = new Date(targetDate);
    
    // Правильно определяем понедельник (getDay() возвращает 0 для воскресенья, 1 для понедельника и т.д.)
    const dayOfWeek = targetDate.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Если воскресенье (0), то 6 дней назад, иначе dayOfWeek - 1
    startOfWeek.setDate(targetDate.getDate() - daysToMonday);
    startOfWeek.setHours(0, 0, 0, 0); // Устанавливаем начало дня
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Воскресенье
    endOfWeek.setHours(23, 59, 59, 999); // Устанавливаем конец дня
    
    console.log(`Проверка еженедельной привычки для даты ${date}:`, {
      targetDate: targetDate.toISOString(),
      startOfWeek: startOfWeek.toISOString(),
      endOfWeek: endOfWeek.toISOString(),
      completionDates
    });
    
    // Проверяем, есть ли отметка в эту неделю
    const hasMarkInWeek = completionDates.some(completionDate => {
      const completionDateObj = parseLocalDateFromKey(normalizeToLocalDateKey(completionDate));
      completionDateObj.setHours(0, 0, 0, 0);
      const isInWeek = completionDateObj >= startOfWeek && completionDateObj <= endOfWeek;
      
      if (isInWeek) {
        console.log(`Найдена отметка в неделе: ${completionDate}`, {
          completionDateObj: completionDateObj.toISOString(),
          startOfWeek: startOfWeek.toISOString(),
          endOfWeek: endOfWeek.toISOString()
        });
      }
      
      return isInWeek;
    });
    
    console.log(`Результат проверки: ${hasMarkInWeek}`);
    return hasMarkInWeek;
  }
  
  return normalizedSet.has(normDate);
}

/**
 * Проверяет, должна ли привычка отображаться для отметки в указанную дату
 */
export function shouldHabitBeAvailableForDate(habit: Habit, date: string): boolean {
  // Для ежедневных привычек доступны каждый день
  if (habit.frequency === 'daily') {
    return true;
  }
  
  // Для еженедельных привычек проверяем день недели создания
  if (habit.frequency === 'weekly') {
    const createdAt = new Date(habit.createdAt);
    const targetDate = new Date(date);

    // Нормализуем даты (убираем время)
    const createdDateOnly = new Date(createdAt.getFullYear(), createdAt.getMonth(), createdAt.getDate());
    const targetDateOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());

    // Нельзя отмечать до даты создания
    if (targetDateOnly < createdDateOnly) {
      return false;
    }

    // Разрешаем отметку в любой день недели после создания.
    // Ограничение «не более 1 раза в неделю» уже обеспечивается canMarkHabitOnDate.
    return true;
  }
  
  return true;
}