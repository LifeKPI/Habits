"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { type Language, type TranslationKey, getTranslation } from "../lib/translations"

const LANGUAGE_STORAGE_KEY = 'lifekpi-habits-language'

// Define the context type
interface LanguageContextType {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: TranslationKey) => string
}

// Create the context with default values
const LanguageContext = createContext<LanguageContextType>({
  language: "ru",
  setLanguage: () => {},
  t: () => "",
})

const getLanguageFromUrl = (): Language | null => {
  if (typeof window === "undefined") return null

  const requestedLanguage = new URLSearchParams(window.location.search).get("lang")
  return requestedLanguage === "ru" || requestedLanguage === "en" ? requestedLanguage : null
}

// Create a provider component
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  // URL имеет приоритет — так ссылки из sitemap открывают нужную языковую версию.
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const requestedLanguage = getLanguageFromUrl()
      if (requestedLanguage) return requestedLanguage

      const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language
      return (savedLanguage === 'ru' || savedLanguage === 'en') ? savedLanguage : 'ru'
    }
    return 'ru'
  })

  // Функция для установки языка с сохранением в localStorage
  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage)
    if (typeof window !== 'undefined') {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLanguage)

      const url = new URL(window.location.href)
      if (newLanguage === 'en') {
        url.searchParams.set('lang', 'en')
      } else {
        url.searchParams.delete('lang')
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    }
  }

  // Загружаем язык из localStorage при инициализации
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (getLanguageFromUrl()) return

      const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY) as Language
      if (savedLanguage && (savedLanguage === 'ru' || savedLanguage === 'en') && savedLanguage !== language) {
        setLanguageState(savedLanguage)
      } else if (savedLanguage && !(savedLanguage === 'ru' || savedLanguage === 'en')) {
        setLanguageState('ru')
        localStorage.setItem(LANGUAGE_STORAGE_KEY, 'ru')
      }
    }
  }, [])

  // Слушаем изменения localStorage (для синхронизации между вкладками)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === LANGUAGE_STORAGE_KEY && e.newValue) {
          const newLanguage = e.newValue as Language
          if (newLanguage && (newLanguage === 'ru' || newLanguage === 'en') && newLanguage !== language) {
            setLanguageState(newLanguage)
          }
        }
      }

      window.addEventListener('storage', handleStorageChange)
      return () => window.removeEventListener('storage', handleStorageChange)
    }
  }, [language])

  // Translation function
  const t = (key: TranslationKey): string => {
    return getTranslation(language, key)
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}

// Create a custom hook for using the language context
export const useLanguage = () => useContext(LanguageContext)
