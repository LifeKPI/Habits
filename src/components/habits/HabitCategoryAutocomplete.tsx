'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check, Star } from 'lucide-react';
import { habitCategories } from '../../types/habit';
import { useLanguage } from '../../contexts/language-context';

type HabitCategoryAutocompleteProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

const HabitCategoryAutocomplete = ({
  value,
  onChange,
  placeholder,
  className = '',
}: HabitCategoryAutocompleteProps) => {
  const { t } = useLanguage();
  
  // Маппинг русских названий категорий на ключи переводов
  const categoryTranslationMap: Record<string, string> = {
    'Общее': 'habits.categories.general',
    'Здоровье': 'habits.categories.health',
    'Фитнес': 'habits.categories.fitness',
    'Продуктивность': 'habits.categories.productivity',
    'Обучение': 'habits.categories.education',
    'Финансы': 'habits.categories.finance',
    'Отношения': 'habits.categories.relationships',
    'Духовность': 'habits.categories.spirituality',
    'Творчество': 'habits.categories.creativity',
    'Карьера': 'habits.categories.career',
    'Личное развитие': 'habits.categories.personalDevelopment',
  };
  
  // Функция для получения переведенного названия категории
  const getTranslatedCategory = (category: string): string => {
    const translationKey = categoryTranslationMap[category];
    return translationKey ? t(translationKey) : category;
  };
  
  const defaultPlaceholder = t('habits.selectCategory');
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);


  // Получаем избранные категории из localStorage
  const getFavoriteCategories = (): string[] => {
    try {
      const favorites = localStorage.getItem('habitCategoryFavorites');
      return favorites ? JSON.parse(favorites) : [];
    } catch {
      return [];
    }
  };

  const [favoriteCategories, setFavoriteCategories] = useState<string[]>(getFavoriteCategories());
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0, width: 0 });

  // Функция для обновления позиции выпадающего списка
  const updateDropdownPosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPosition({
        left: rect.left,
        top: rect.bottom + 4,
        width: rect.width
      });
    }
  };

  // Обновляем позицию при открытии выпадающего списка
  useEffect(() => {
    if (isOpen) {
      updateDropdownPosition();
    }
  }, [isOpen]);

  // Глобальный обработчик кликов для закрытия всех выпадающих списков
  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Проверяем, что клик не по нашему компоненту
      if (!target.closest('.habit-category-autocomplete')) {
        // Закрываем все выпадающие списки
        const allDropdowns = document.querySelectorAll('[data-dropdown-open="true"]');
        allDropdowns.forEach(dropdown => {
          dropdown.setAttribute('data-dropdown-open', 'false');
        });
        
        // Закрываем меню действий
        const actionMenus = document.querySelectorAll('.actions-menu');
        actionMenus.forEach(menu => {
          const menuButton = menu.querySelector('button');
          if (menuButton) {
            menuButton.click();
          }
        });
        
        // Закрываем наш список
        if (isOpen) {
          setIsOpen(false);
          setSearchTerm('');
          setHighlightedIndex(-1);
        }
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleGlobalClick);
      return () => document.removeEventListener('mousedown', handleGlobalClick);
    }
  }, [isOpen]);

  // Фильтруем категории по поисковому запросу (поиск по оригинальному и переведенному названию)
  const filteredCategories = habitCategories.filter(category => {
    const originalMatch = category.toLowerCase().includes(searchTerm.toLowerCase());
    const translatedMatch = getTranslatedCategory(category).toLowerCase().includes(searchTerm.toLowerCase());
    return originalMatch || translatedMatch;
  });

  // Добавляем категорию в избранное
  const toggleFavorite = (category: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavorites = favoriteCategories.includes(category)
      ? favoriteCategories.filter(fav => fav !== category)
      : [...favoriteCategories, category];
    
    setFavoriteCategories(newFavorites);
    localStorage.setItem('habitCategoryFavorites', JSON.stringify(newFavorites));
  };

  // Обработчик открытия/закрытия
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setSearchTerm('');
      setHighlightedIndex(-1);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  // Обработчик выбора категории
  const handleSelect = (category: string) => {
    onChange(category);
    setIsOpen(false);
    setSearchTerm('');
    setHighlightedIndex(-1);
  };

  // Обработчик нажатия клавиш
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        toggleDropdown();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < filteredCategories.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : filteredCategories.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && filteredCategories[highlightedIndex]) {
          handleSelect(filteredCategories[highlightedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(-1);
        break;
    }
  };

  // Обработчик клика вне компонента
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Сброс подсветки при изменении поискового запроса
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [searchTerm]);

  return (
    <div 
      className={`relative habit-category-autocomplete ${className}`} 
      ref={dropdownRef}
      data-dropdown-open={isOpen}
    >
      {/* Поле ввода */}
      <div
        className="relative cursor-pointer"
        onClick={toggleDropdown}
      >
        <input
          ref={inputRef}
          type="text"
          value={isOpen ? searchTerm : (value ? getTranslatedCategory(value) : '')}
          onChange={(e) => {
            if (isOpen) {
              setSearchTerm(e.target.value);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || defaultPlaceholder}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 pr-10 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none transition-colors cursor-pointer"
          readOnly={!isOpen}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          {isOpen ? (
            <Search className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </div>

      {/* Выпадающий список */}
      {isOpen && (
        <div className="fixed z-[9999] bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800 hover:scrollbar-thumb-gray-400 dark:hover:scrollbar-thumb-gray-500" style={{ 
          left: dropdownPosition.left,
          top: dropdownPosition.top,
          width: dropdownPosition.width
        }}>
          {searchTerm ? (
            // Показываем результаты поиска
            filteredCategories.length > 0 ? (
              filteredCategories.map((category, index) => (
                <div
                  key={category}
                  onClick={() => handleSelect(category)}
                  className={`px-3 py-2 cursor-pointer flex items-center justify-between transition-colors ${
                    index === highlightedIndex
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  <span className="text-sm">{getTranslatedCategory(category)}</span>
                  <div className="flex items-center gap-2">
                    {value === category && (
                      <Check className="w-4 h-4 text-blue-500" />
                    )}
                    <button
                      onClick={(e) => toggleFavorite(category, e)}
                      className={`p-1 rounded transition-colors ${
                        favoriteCategories.includes(category)
                          ? 'text-yellow-500 hover:text-yellow-600'
                          : 'text-gray-400 hover:text-yellow-500'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${favoriteCategories.includes(category) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
                {t('habits.categoryNotFound')}
              </div>
            )
          ) : (
            // Показываем простой список с избранными
            <div>
              {/* Избранные категории */}
              {favoriteCategories.length > 0 && (
                <div>
                  <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600">
                    ⭐ {t('habits.favorites')}
                  </div>
                  {favoriteCategories.map((category) => (
                    <div
                      key={category}
                      onClick={() => handleSelect(category)}
                      className="px-3 py-2 cursor-pointer flex items-center justify-between transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <span className="text-sm">{getTranslatedCategory(category)}</span>
                      <div className="flex items-center gap-2">
                        {value === category && (
                          <Check className="w-4 h-4 text-blue-500" />
                        )}
                        <button
                          onClick={(e) => toggleFavorite(category, e)}
                          className="p-1 rounded transition-colors text-yellow-500 hover:text-yellow-600"
                        >
                          <Star className="w-3 h-3 fill-current" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {/* Разделительная полоска */}
                  <div className="border-t border-gray-200 dark:border-gray-600"></div>
                </div>
              )}

              {/* Все остальные категории */}
              {habitCategories
                .filter(category => !favoriteCategories.includes(category))
                .map((category, index) => (
                  <div
                    key={category}
                    onClick={() => handleSelect(category)}
                    className={`px-3 py-2 cursor-pointer flex items-center justify-between transition-colors ${
                      index === highlightedIndex
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white'
                    }`}
                  >
                    <span className="text-sm">{getTranslatedCategory(category)}</span>
                    <div className="flex items-center gap-2">
                      {value === category && (
                        <Check className="w-4 h-4 text-blue-500" />
                      )}
                      <button
                        onClick={(e) => toggleFavorite(category, e)}
                        className={`p-1 rounded transition-colors ${
                          favoriteCategories.includes(category)
                            ? 'text-yellow-500 hover:text-yellow-600'
                            : 'text-gray-400 hover:text-yellow-500'
                        }`}
                      >
                        <Star className={`w-3 h-3 ${favoriteCategories.includes(category) ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HabitCategoryAutocomplete;
