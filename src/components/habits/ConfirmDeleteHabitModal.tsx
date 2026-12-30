'use client';

import React, { useState } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../../contexts/language-context';

type ConfirmDeleteHabitModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (skipConfirmation: boolean) => void;
  habitTitle: string;
};

const ConfirmDeleteHabitModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  habitTitle 
}: ConfirmDeleteHabitModalProps) => {
  const [skipConfirmation, setSkipConfirmation] = useState(false);
  const { language } = useLanguage();
  const ru = language === 'ru';

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(skipConfirmation);
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[9999] bg-black/70"
        onClick={onClose}
        style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
      />
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
        style={{ top: 0, left: 0, right: 0, bottom: 0, margin: 0 }}
      >
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {ru ? 'Удалить привычку' : 'Delete habit'}
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label={ru ? 'Закрыть' : 'Close'}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {ru ? 'Вы уверены, что хотите удалить привычку' : 'Are you sure you want to delete'} <strong className="text-gray-900 dark:text-white">"{habitTitle}"</strong>?
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
              {ru ? 'Это действие нельзя отменить. Привычка будет удалена навсегда.' : 'This cannot be undone. The habit will be permanently deleted.'}
            </p>
            
            {/* Чекбокс "Больше не показывать" */}
            <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <input
                type="checkbox"
                id="skipConfirmation"
                checked={skipConfirmation}
                onChange={(e) => setSkipConfirmation(e.target.checked)}
                className="w-4 h-4 text-red-600 bg-gray-100 border-gray-300 rounded focus:ring-red-500 dark:focus:ring-red-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
              />
              <label 
                htmlFor="skipConfirmation" 
                className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
              >
                {ru ? 'Больше не показывать это предупреждение' : 'Do not show this warning again'}
              </label>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              {ru ? 'Отмена' : 'Cancel'}
            </button>
            <button
              onClick={handleConfirm}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {ru ? 'Удалить' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConfirmDeleteHabitModal;
