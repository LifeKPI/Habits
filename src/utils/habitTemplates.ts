import type { Habit } from '../types/habit';

export interface HabitTemplate {
  id: string;
  title: string;
  description: string;
  frequency: 'daily' | 'weekly';
  type: 'good' | 'bad';
  category: string;
  timeOfDay?: string;
  targetDays: number;
  color: string;
  icon?: string;
  createdAt: string;
  updatedAt?: string;
}

// Генерируем уникальный ID для шаблона
export const generateTemplateId = (): string => {
  return `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Сохраняем шаблон в localStorage
export const saveHabitTemplate = (template: Omit<HabitTemplate, 'id' | 'createdAt'>): HabitTemplate => {
  const newTemplate: HabitTemplate = {
    ...template,
    id: generateTemplateId(),
    createdAt: new Date().toISOString(),
  };

  const templates = getHabitTemplates();
  templates.push(newTemplate);
  localStorage.setItem('habitTemplates', JSON.stringify(templates));
  
  return newTemplate;
};

// Получаем все шаблоны из localStorage
export const getHabitTemplates = (): HabitTemplate[] => {
  try {
    const templates = localStorage.getItem('habitTemplates');
    return templates ? JSON.parse(templates) : [];
  } catch (error) {
    console.error('Ошибка при загрузке шаблонов привычек:', error);
    return [];
  }
};

// Удаляем шаблон по ID
export const deleteHabitTemplate = (templateId: string): boolean => {
  try {
    const templates = getHabitTemplates();
    const filteredTemplates = templates.filter(template => template.id !== templateId);
    localStorage.setItem('habitTemplates', JSON.stringify(filteredTemplates));
    return true;
  } catch (error) {
    console.error('Ошибка при удалении шаблона привычки:', error);
    return false;
  }
};

// Обновляем шаблон
export const updateHabitTemplate = (templateId: string, updates: Partial<HabitTemplate>): boolean => {
  try {
    const templates = getHabitTemplates();
    const templateIndex = templates.findIndex(template => template.id === templateId);
    
    if (templateIndex === -1) {
      return false;
    }
    
    templates[templateIndex] = {
      ...templates[templateIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    localStorage.setItem('habitTemplates', JSON.stringify(templates));
    return true;
  } catch (error) {
    console.error('Ошибка при обновлении шаблона привычки:', error);
    return false;
  }
};

// Преобразуем привычку в шаблон
export const habitToTemplate = (habit: Habit): Omit<HabitTemplate, 'id' | 'createdAt'> => {
  return {
    title: habit.title,
    description: habit.description || '',
    frequency: habit.frequency,
    type: habit.type || 'good',
    category: habit.category,
    timeOfDay: habit.timeOfDay,
    targetDays: habit.targetDays || 60,
    color: habit.color || '#3B82F6',
    icon: habit.icon,
    // НЕ сохраняем состояние приостановки в шаблон
    // paused, pauseStartDate, pauseEndDate не включаем
  };
};

// Преобразуем шаблон в данные для формы привычки
export const templateToHabitData = (template: HabitTemplate): Partial<Habit> => {
  return {
    title: template.title,
    description: template.description,
    frequency: template.frequency,
    type: template.type,
    category: template.category,
    timeOfDay: template.timeOfDay,
    targetDays: template.targetDays,
    color: template.color,
    icon: template.icon,
    // Явно устанавливаем как активную привычку
    paused: false,
    pauseStartDate: undefined,
    pauseEndDate: undefined,
  };
};

// Проверяем, является ли привычка шаблоном
export const isHabitInTemplates = (habit: Habit): boolean => {
  try {
    const templates = getHabitTemplates();
    return templates.some(template => 
      template.title === habit.title &&
      template.description === (habit.description || '') &&
      template.frequency === habit.frequency &&
      template.category === habit.category
    );
  } catch (error) {
    console.error('Ошибка при проверке шаблонов:', error);
    return false;
  }
};

// Находим шаблон по привычке
export const findTemplateByHabit = (habit: Habit): HabitTemplate | null => {
  try {
    const templates = getHabitTemplates();
    return templates.find(template => 
      template.title === habit.title &&
      template.description === (habit.description || '') &&
      template.frequency === habit.frequency &&
      template.category === habit.category
    ) || null;
  } catch (error) {
    console.error('Ошибка при поиске шаблона:', error);
    return null;
  }
};
