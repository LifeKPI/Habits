import React from 'react'
import { createRoot } from 'react-dom/client'
import { CalendarDays, Timer } from 'lucide-react'
import { LanguageProvider, useLanguage } from './contexts/language-context'
import FreeHabitsSourcePage from './components/FreeHabitsSourcePage'
import './index.css'

function App() {
  const { language } = useLanguage()
  const ru = language === 'ru'
  return (
    <div className="flex min-h-[138.889dvh] flex-col bg-white">
      <header className="sticky top-0 z-50 bg-white">
        <nav aria-label={ru ? 'Основная навигация' : 'Main navigation'} className="mx-auto flex min-h-16 w-full flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8 min-[1280px]:min-h-28">
          <a href="https://github.com/LifeKPI" className="flex items-center gap-2 rounded-lg text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" aria-label="LifeKPI">
            <img src={`${import.meta.env.BASE_URL}lifekpi-logo.svg`} alt="" className="h-8 w-8 min-[1280px]:h-11 min-[1280px]:w-11" />
            <span className="text-xl font-bold tracking-[-0.035em] sm:text-2xl min-[1280px]:text-3xl">LifeKPI</span>
          </a>
          <div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-slate-200 bg-slate-100/90 p-1 text-sm font-medium text-slate-600 min-[1280px]:text-xl">
            <a href="https://lifekpi.github.io/LifeKPI-Calendar/" className="inline-flex items-center gap-2 rounded-full px-3 py-2 hover:bg-white hover:text-slate-950"><CalendarDays size={18}/>{ru ? 'Календарь' : 'Calendar'}</a>
            <a href="https://lifekpi.github.io/LifeKPI-Pomodoro-Timer/" className="inline-flex items-center gap-2 rounded-full px-3 py-2 hover:bg-white hover:text-slate-950"><Timer size={18}/>{ru ? 'Помодоро' : 'Pomodoro'}</a>
          </div>
        </nav>
      </header>
      <FreeHabitsSourcePage />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>)
