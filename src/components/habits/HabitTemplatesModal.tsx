'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, Search, Plus, Trash2, Sparkles, Clock, Calendar, Target, Zap, TrendingUp, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDevice } from '../../contexts/DeviceContext';
import type { Habit } from '../../types/habit';
import { getHabitTemplates, deleteHabitTemplate, type HabitTemplate, templateToHabitData } from '../../utils/habitTemplates';

type HabitTemplatesModalProps = {
  isOpen: boolean;
  onClose: () => void;
  /**
   * When provided, modal works in "pick template" mode (caller decides what to do).
   * This is useful for prefilling forms.
   */
  onSelect?: (template: HabitTemplate) => void;
  /**
   * Create habit from template (default behavior, used by Habits page).
   * Required unless `onSelect` is provided.
   */
  onUseTemplate?: (partial: Partial<Habit>) => Promise<void> | void;
  /** Toast helper */
  onToast?: (type: 'success' | 'error' | 'info', message: string) => void;
};

export default function HabitTemplatesModal({ isOpen, onClose, onSelect, onUseTemplate, onToast }: HabitTemplatesModalProps) {
  const { deviceType } = useDevice();
  const isMobile = deviceType === 'mobile';
  const [query, setQuery] = useState('');
  const [templates, setTemplates] = useState<HabitTemplate[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    try {
      setTemplates(getHabitTemplates());
    } catch {
      setTemplates([]);
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    if (!query.trim()) return templates;
    const q = query.trim().toLowerCase();
    return templates.filter(t => [t.title, t.description, t.category].some(f => (f || '').toLowerCase().includes(q)));
  }, [templates, query]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" 
        onClick={onClose}
        style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
      />
      
      {/* Modal Container */}
      <div 
        className={`fixed inset-0 z-[51] flex items-center justify-center ${isMobile ? 'p-0' : 'p-4'}`}
        style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
        role="dialog" 
        aria-modal="true" 
        aria-label="Шаблоны привычек"
      >

      {/* Modal */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className={`relative w-full bg-white dark:bg-gradient-to-br dark:from-gray-800 dark:via-gray-850 dark:to-gray-900 rounded-2xl shadow-2xl border-2 border-gray-200 dark:border-gray-700/50 overflow-hidden ${
          isMobile ? 'max-w-full h-screen rounded-none' : 'max-w-4xl max-h-[85vh]'
        }`}
      >
        {/* Custom scrollbar styles */}
        <style>{`
          .templates-scroll::-webkit-scrollbar {
            width: 8px;
          }
          .templates-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .templates-scroll::-webkit-scrollbar-thumb {
            background: linear-gradient(to bottom, rgb(139, 92, 246), rgb(99, 102, 241));
            border-radius: 4px;
          }
          .templates-scroll::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(to bottom, rgb(124, 58, 237), rgb(79, 70, 229));
          }
          .dark .templates-scroll::-webkit-scrollbar-thumb {
            background: linear-gradient(to bottom, rgb(124, 58, 237), rgb(79, 70, 229));
          }
        `}</style>

        {/* Header */}
        <div className={`flex items-center bg-gradient-to-r from-purple-500 to-indigo-600 dark:from-purple-600 dark:to-indigo-700 text-white ${
          isMobile ? 'p-4 justify-between' : 'p-6 justify-between'
        }`}>
          {isMobile ? (
            <>
              <button
                className="bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl transition-all duration-200 active:scale-95 p-2"
                onClick={onClose}
                aria-label="Назад"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h3 className="font-bold tracking-tight text-lg">
                Готовые шаблоны
              </h3>
              <div className="w-10" /> {/* Spacer for centering */}
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div className={`bg-white/20 backdrop-blur-sm rounded-xl shadow-lg ${
                  isMobile ? 'p-2' : 'p-2.5'
                }`}>
                  <Sparkles className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
                </div>
                <div>
                  <h3 className={`font-bold tracking-tight ${isMobile ? 'text-lg' : 'text-2xl'}`}>
                    Шаблоны привычек
                  </h3>
                  <p className="text-sm text-white/80 font-medium">
                    {templates.length} {templates.length === 1 ? 'шаблон' : templates.length < 5 ? 'шаблона' : 'шаблонов'}
                  </p>
                </div>
              </div>
              <button
                className={`bg-white/10 backdrop-blur-sm hover:bg-white/20 rounded-xl transition-all duration-200 active:scale-95 ${
                  isMobile ? 'p-2' : 'p-2.5'
                }`}
                onClick={onClose}
                aria-label="Закрыть"
              >
                <X className={isMobile ? 'w-5 h-5' : 'w-6 h-6'} />
              </button>
            </>
          )}
        </div>

        {/* Search */}
        <div className={isMobile ? 'p-4 pb-0' : 'p-6 pb-0'}>
          <div className="relative">
            <Search className={`absolute text-gray-400 dark:text-gray-500 ${
              isMobile ? 'w-4 h-4 left-3 top-1/2 -translate-y-1/2' : 'w-5 h-5 left-4 top-1/2 -translate-y-1/2'
            }`} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию, описанию или категории..."
              className={`w-full bg-gray-50 dark:bg-gray-800/60 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-purple-500 dark:focus:border-purple-600 focus:ring-2 focus:ring-purple-500/20 transition-all duration-200 ${
                isMobile ? 'pl-10 pr-4 py-2.5 text-sm' : 'pl-12 pr-5 py-3 text-base'
              }`}
                aria-label="Поиск шаблонов"
              />
            {query && (
              <button
                onClick={() => setQuery('')}
                className={`absolute text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors ${
                  isMobile ? 'right-3 top-1/2 -translate-y-1/2' : 'right-4 top-1/2 -translate-y-1/2'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
            </div>
          </div>

        {/* Content */}
        <div className={`templates-scroll overflow-y-auto ${
          isMobile ? 'p-4 pb-20' : 'p-6 pb-24'
        } ${isMobile ? 'h-[calc(100vh-180px)]' : 'h-[calc(85vh-240px)]'}`}>
          <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`flex flex-col items-center justify-center text-center ${
                  isMobile ? 'py-12' : 'py-20'
                }`}
              >
                <div className={`bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-2xl shadow-lg ${
                  isMobile ? 'p-4 mb-4' : 'p-6 mb-6'
                }`}>
                  <Sparkles className={`text-purple-500 dark:text-purple-400 ${
                    isMobile ? 'w-12 h-12' : 'w-16 h-16'
                  }`} />
            </div>
                <h4 className={`font-bold text-gray-900 dark:text-white mb-2 ${
                  isMobile ? 'text-base' : 'text-lg'
                }`}>
                  {query ? 'Ничего не найдено' : 'Нет шаблонов'}
                </h4>
                <p className={`text-gray-600 dark:text-gray-400 max-w-md ${
                  isMobile ? 'text-xs' : 'text-sm'
                }`}>
                  {query 
                    ? 'Попробуйте изменить запрос или очистить фильтр'
                    : 'Сохраните привычку как шаблон в меню действий, чтобы быстро создавать похожие привычки'}
                </p>
              </motion.div>
          ) : (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`grid gap-3 ${
                  isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}
              >
                {filtered.map((t, index) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`group relative bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-800/80 dark:to-gray-900/50 rounded-xl border-2 border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden ${
                      isMobile ? 'p-4' : 'p-5'
                    }`}
                  >
                    {/* Type badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                        t.type === 'bad'
                          ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white'
                          : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                      }`}>
                        {t.type === 'bad' ? (
                          <>
                            <Zap className="w-3 h-3" />
                            {isMobile ? '' : 'Плохая'}
                          </>
                        ) : (
                          <>
                            <TrendingUp className="w-3 h-3" />
                            {isMobile ? '' : 'Полезная'}
                          </>
                        )}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {/* Title & Description */}
                      <div className={isMobile ? 'pr-12' : 'pr-20'}>
                        <h4 className={`font-bold text-gray-900 dark:text-white mb-1 line-clamp-2 ${
                          isMobile ? 'text-sm' : 'text-base'
                        }`}>
                          {t.title}
                        </h4>
                        {t.description && (
                          <p className={`text-gray-600 dark:text-gray-400 line-clamp-2 ${
                            isMobile ? 'text-xs' : 'text-sm'
                          }`}>
                            {t.description}
                          </p>
                        )}
                      </div>

                      {/* Meta info */}
                      <div className={`flex flex-wrap gap-2 ${isMobile ? 'text-[10px]' : 'text-xs'}`}>
                        {/* Category */}
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg font-semibold border border-purple-200 dark:border-purple-800/50">
                          <Target className="w-3 h-3" />
                          {t.category}
                        </span>

                        {/* Frequency */}
                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg font-semibold border border-blue-200 dark:border-blue-800/50">
                          <Calendar className="w-3 h-3" />
                          {t.frequency === 'weekly' ? 'Еженедельно' : 'Ежедневно'}
                        </span>

                        {/* Time if available */}
                        {t.timeOfDay && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-lg font-semibold border border-orange-200 dark:border-orange-800/50">
                            <Clock className="w-3 h-3" />
                            {t.timeOfDay}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={async () => {
                          // "Pick template" mode (prefill form)
                          if (onSelect) {
                            onSelect(t);
                            onClose();
                            return;
                          }

                          // Default mode (create habit)
                          if (!onUseTemplate) {
                            onToast?.('error', 'Не удалось применить шаблон');
                            return;
                          }

                          try {
                            await onUseTemplate(templateToHabitData(t));
                            onToast?.('success', `Создана привычка из шаблона: ${t.title}`);
                            onClose();
                          } catch (e) {
                            onToast?.('error', 'Не удалось применить шаблон');
                          }
                        }}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 dark:hover:from-blue-700 dark:hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg font-bold active:scale-95 ${
                            isMobile ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
                          }`}
                      >
                          <Plus className={isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
                          Использовать
                      </button>
                      <button
                        onClick={() => {
                          try {
                            const ok = deleteHabitTemplate(t.id);
                            if (ok) {
                              setTemplates(getHabitTemplates());
                              onToast?.('success', 'Шаблон удалён');
                            } else onToast?.('error', 'Ошибка удаления');
                          } catch {
                            onToast?.('error', 'Ошибка удаления');
                          }
                        }}
                          className={`bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 rounded-lg border-2 border-red-200 dark:border-red-800/50 transition-all duration-200 active:scale-95 ${
                            isMobile ? 'p-2' : 'p-2.5'
                          }`}
                        aria-label="Удалить шаблон"
                        title="Удалить шаблон"
                      >
                          <Trash2 className={isMobile ? 'w-4 h-4' : 'w-4.5 h-4.5'} />
                      </button>
                    </div>
                  </div>
                  </motion.div>
              ))}
              </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className={`absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800/95 backdrop-blur-sm border-t-2 border-gray-200 dark:border-gray-700 ${
          isMobile ? 'p-4' : 'px-6 py-4'
        }`}>
          <div className="flex items-center justify-between">
            <div className={`text-gray-600 dark:text-gray-400 font-medium ${
              isMobile ? 'text-xs' : 'text-sm'
            }`}>
              {filtered.length} {filtered.length === 1 ? 'шаблон' : filtered.length < 5 ? 'шаблона' : 'шаблонов'}
              {query && ` найдено`}
            </div>
            <button 
              onClick={onClose} 
              className={`bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-500 text-gray-800 dark:text-gray-200 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg font-bold active:scale-95 border-2 border-gray-300 dark:border-gray-600 ${
                isMobile ? 'px-5 py-2 text-sm' : 'px-6 py-2.5 text-base'
              }`}
            >
              Закрыть
            </button>
          </div>
        </div>
      </motion.div>
      </div>
    </>
  );
}
