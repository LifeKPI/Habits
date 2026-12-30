import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Утилита для объединения классов Tailwind
 * Предотвращает конфликты классов и обеспечивает правильное слияние
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

