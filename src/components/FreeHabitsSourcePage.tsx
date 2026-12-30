import "./habits/habits-sizing.css"
import { useEffect, useMemo, useState } from "react"
import { useLanguage } from "../contexts/language-context"
import { ToastProvider, useToasts } from "../contexts/ToastContext"
import type { Habit } from "../types/habit"
import { getLocalDateString, normalizeToLocalDateKey } from "../utils/date"
import WeeklyHabitTracker from "./habits/WeeklyHabitTracker"
import HabitForm from "./habits/HabitForm"
import HabitDetails from "./habits/HabitDetails"
import ConfirmDeleteHabitModal from "./habits/ConfirmDeleteHabitModal"
import { HabitStatsModal } from "./habits/HabitStatsModal"

const STORAGE_KEY = "lifekpi-free-habits-source-v1"
const LEGACY_STORAGE_KEY = "lifekpi-free-habits-v1"
const SKIP_DELETE_KEY = "lifekpi-free-habits-skip-delete-confirmation"

type HabitDraft = Omit<
  Habit,
  "id" | "userId" | "completed" | "createdAt" | "updatedAt" | "streak" | "completionDates"
>
type LegacyHabit = {
  id?: string
  name?: string
  note?: string
  kind?: "good" | "bad"
  category?: string
  color?: string
  frequency?: "daily" | "weekly"
  time?: string
  target?: number | null
  unit?: string
  logs?: Record<string, number>
}

const categoryToRussian: Record<string, string> = {
  health: "Здоровье",
  fitness: "Фитнес",
  focus: "Продуктивность",
  learning: "Обучение",
  finance: "Финансы",
  personal: "Личное развитие",
}

function migrateLegacyHabit(value: LegacyHabit, index: number): Habit {
  const logs = value.logs ?? {}
  const completionDates = Object.entries(logs)
    .filter(([, amount]) => Number(amount) > 0)
    .map(([date]) => normalizeToLocalDateKey(date))
  const isNumeric = Number(value.target) > 0
  const numericCompletionData = isNumeric
    ? Object.fromEntries(Object.entries(logs).filter(([, amount]) => Number(amount) > 0))
    : undefined
  const now = new Date().toISOString()

  return {
    id: value.id || ("habit-" + Date.now() + "-" + index),
    title: value.name || "Новая привычка",
    description: value.note || "",
    frequency: value.frequency === "weekly" ? "weekly" : "daily",
    timeOfDay: value.time || undefined,
    category: categoryToRussian[value.category || ""] || "Общее",
    streak: 0,
    targetDays: 7,
    completionDates,
    completed: completionDates.includes(getLocalDateString()),
    userId: "local-only",
    createdAt: now,
    updatedAt: now,
    color: value.color || "#4169FF",
    type: value.kind === "bad" ? "bad" : "good",
    isNumeric,
    numericUnit: isNumeric ? value.unit || "" : undefined,
    numericTarget: isNumeric ? Number(value.target) : undefined,
    numericCompletionData,
    sortOrder: index,
  }
}

function loadHabits(): Habit[] {
  if (typeof window === "undefined") return []
  try {
    const sourceValue = localStorage.getItem(STORAGE_KEY)
    if (sourceValue) {
      const parsed: unknown = JSON.parse(sourceValue)
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is Habit =>
          Boolean(item && typeof item.id === "string" && typeof item.title === "string" && Array.isArray(item.completionDates))
        )
      }
    }

    const legacyValue = localStorage.getItem(LEGACY_STORAGE_KEY)
    const parsedLegacy: unknown = legacyValue ? JSON.parse(legacyValue) : []
    return Array.isArray(parsedLegacy)
      ? parsedLegacy.map((item, index) => migrateLegacyHabit(item as LegacyHabit, index))
      : []
  } catch {
    return []
  }
}

function HabitPageContent() {
  const { language } = useLanguage()
  const { addToast } = useToasts()
  const [habits, setHabits] = useState<Habit[]>(loadHabits)
  const [formOpen, setFormOpen] = useState(false)
  const [formHabitId, setFormHabitId] = useState<string | null>(null)
  const [detailHabitId, setDetailHabitId] = useState<string | null>(null)
  const [deleteHabitId, setDeleteHabitId] = useState<string | null>(null)
  const [statsHabitId, setStatsHabitId] = useState<string | null>(null)
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [habits])

  const formHabit = useMemo(
    () => habits.find((habit) => habit.id === formHabitId),
    [formHabitId, habits],
  )
  const detailHabit = useMemo(
    () => habits.find((habit) => habit.id === detailHabitId),
    [detailHabitId, habits],
  )
  const deleteHabit = useMemo(
    () => habits.find((habit) => habit.id === deleteHabitId),
    [deleteHabitId, habits],
  )
  const statsHabit = useMemo(
    () => habits.find((habit) => habit.id === statsHabitId),
    [statsHabitId, habits],
  )

  const closeForm = () => {
    setFormOpen(false)
    setFormHabitId(null)
  }
  const openCreateForm = () => {
    setFormHabitId(null)
    setFormOpen(true)
  }
  const openEditForm = (habit: Habit) => {
    setDetailHabitId(null)
    setFormHabitId(habit.id)
    setFormOpen(true)
  }

  const saveHabit = async (draft: HabitDraft, extras?: { startDate?: string }) => {
    const now = new Date().toISOString()
    setHabits((current) => {
      const existing = formHabitId ? current.find((habit) => habit.id === formHabitId) : undefined
      const next: Habit = {
        ...existing,
        ...draft,
        id: existing?.id ?? (crypto.randomUUID?.() || ("habit-" + Date.now())),
        userId: "local-only",
        completed: existing?.completed ?? false,
        createdAt: extras?.startDate && (!existing || normalizeToLocalDateKey(existing.createdAt) !== extras.startDate)
          ? new Date(`${extras.startDate}T00:00:00`).toISOString()
          : existing?.createdAt ?? now,
        updatedAt: now,
        streak: existing?.streak ?? 0,
        completionDates: existing?.completionDates ?? [],
        sortOrder: existing?.sortOrder ?? current.length,
      }
      return existing
        ? current.map((habit) => (habit.id === existing.id ? next : habit))
        : [...current, next]
    })
    closeForm()
    addToast("success", language === "ru" ? "Привычка сохранена" : "Habit saved")
  }

  const toggleHabitDate = async (
    habitId: string,
    dateKey: string,
    shouldComplete: boolean,
    numericValue?: number,
  ) => {
    const normalizedDate = normalizeToLocalDateKey(dateKey)
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== habitId) return habit
        const completionDates = new Set(habit.completionDates.map(normalizeToLocalDateKey))
        const numericCompletionData = { ...(habit.numericCompletionData ?? {}) }

        if (shouldComplete) completionDates.add(normalizedDate)
        else completionDates.delete(normalizedDate)

        if (numericValue !== undefined) {
          if (numericValue > 0) numericCompletionData[normalizedDate] = numericValue
          else delete numericCompletionData[normalizedDate]
        } else if (!shouldComplete) {
          delete numericCompletionData[normalizedDate]
        }

        return {
          ...habit,
          completionDates: [...completionDates].sort(),
          numericCompletionData,
          completed: completionDates.has(getLocalDateString()),
          updatedAt: new Date().toISOString(),
        }
      }),
    )
  }

  const requestDelete = (habit: Habit) => {
    let skipConfirmation = false
    try {
      skipConfirmation = localStorage.getItem(SKIP_DELETE_KEY) === "true"
    } catch {
      // Deletion still works if browser storage is restricted.
    }
    if (skipConfirmation) {
      setHabits((current) => current.filter((item) => item.id !== habit.id))
      setDetailHabitId(null)
      return
    }
    setDeleteHabitId(habit.id)
  }

  const confirmDelete = (skipConfirmation: boolean) => {
    if (skipConfirmation) {
      try {
        localStorage.setItem(SKIP_DELETE_KEY, "true")
      } catch {
        // Do not block deleting the habit when preferences cannot be stored.
      }
    }
    if (deleteHabitId) {
      setHabits((current) => current.filter((habit) => habit.id !== deleteHabitId))
      setDetailHabitId(null)
      setStatsHabitId(null)
    }
    setDeleteHabitId(null)
  }

  const reorderHabits = (orderedIds: string[]) => {
    setHabits((current) => {
      const byId = new Map(current.map((habit) => [habit.id, habit]))
      const reordered = orderedIds
        .map((id, index) => {
          const habit = byId.get(id)
          return habit ? { ...habit, sortOrder: index } : null
        })
        .filter((habit): habit is Habit => habit !== null)
      const included = new Set(orderedIds)
      return [...reordered, ...current.filter((habit) => !included.has(habit.id))]
    })
  }

  return (
    <>
      <main className="free-habits-page flex min-h-[70vh] flex-1 bg-white px-3 pb-12 pt-8 dark:bg-slate-950 sm:px-4 sm:pt-10">
        <section className="mx-auto w-full max-w-[1440px]">
          <WeeklyHabitTracker
            habits={habits}
            filterType="all"
            onCreateHabit={openCreateForm}
            onEdit={(habit) => (habit ? openEditForm(habit) : openCreateForm())}
            onDelete={requestDelete}
            onToggle={toggleHabitDate}
            onToggleToday={(habit) => void toggleHabitDate(habit.id, getLocalDateString(), !habit.completionDates.includes(getLocalDateString()))}
            onTogglePreviousDay={(habit) => {
              const yesterday = new Date()
              yesterday.setDate(yesterday.getDate() - 1)
              const key = getLocalDateString(yesterday)
              void toggleHabitDate(habit.id, key, !habit.completionDates.some((date) => normalizeToLocalDateKey(date) === key))
            }}
            onViewStats={(habit) => setStatsHabitId(habit.id)}
            onReorder={reorderHabits}
            onOpenHabitDetail={(habit) => setDetailHabitId(habit.id)}
          />
          {storageError && (
            <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">
              {language === "ru"
                ? "Не удалось сохранить данные в этом браузере. Проверьте настройки приватности или свободное место."
                : "Could not save data in this browser. Check your privacy settings or available storage."}
            </p>
          )}
          <p className="mt-4 text-center text-sm text-slate-600">
            {language === "ru" ? "Данные хранятся только в этом браузере" : "Data stays in this browser only"}
          </p>
        </section>
      </main>

      {formOpen && (
        <HabitForm
          habit={formHabit}
          existingHabits={habits}
          initialTemplatesOpen={!formHabit}
          onClose={closeForm}
          onSubmit={saveHabit}
        />
      )}

      {detailHabit && (
        <HabitDetails
          habit={detailHabit}
          allHabits={habits}
          onClose={() => setDetailHabitId(null)}
          onPickHabit={(habit) => setDetailHabitId(habit.id)}
          onAddHabit={() => {
            setDetailHabitId(null)
            openCreateForm()
          }}
          onEditHabit={openEditForm}
          onToggleHabitDate={toggleHabitDate}
          onConfirmDeleteHabit={(habitId) => {
            const habit = habits.find((item) => item.id === habitId)
            if (habit) requestDelete(habit)
          }}
        />
      )}

      {deleteHabit && (
        <ConfirmDeleteHabitModal
          isOpen
          habitTitle={deleteHabit.title}
          onClose={() => setDeleteHabitId(null)}
          onConfirm={confirmDelete}
        />
      )}

      {statsHabit && (
        <HabitStatsModal
          habit={statsHabit}
          isOpen
          onClose={() => setStatsHabitId(null)}
        />
      )}
    </>
  )
}

export default function FreeHabitsSourcePage() {
  return (
    <ToastProvider>
      <HabitPageContent />
    </ToastProvider>
  )
}
