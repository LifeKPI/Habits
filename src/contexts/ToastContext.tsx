import { createContext, useCallback, useContext, useState, type ReactNode } from "react"

type ToastType = "success" | "error" | "info" | "warning"
type Toast = { id: number; type: ToastType; message: string }
type ToastContextValue = { addToast: (type: ToastType, message: string) => void }

const ToastContext = createContext<ToastContextValue>({
  addToast: () => undefined,
})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Date.now() + Math.random()
    setToasts((current) => [...current, { id, type, message }])
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3600)
  }, [])

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[150] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={"rounded-xl border px-4 py-3 text-sm shadow-lg " + (
              toast.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : toast.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-blue-200 bg-white text-slate-700"
            )}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToasts = () => useContext(ToastContext)
