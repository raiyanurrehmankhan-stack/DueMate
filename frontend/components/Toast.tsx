import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { ToastContext, type ShowToast } from '../hooks/useToast'

interface ToastState {
  id: number
  message: string
  kind: 'success' | 'error'
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)

  const show = useCallback<ShowToast>((message, kind = 'success') => {
    setToast((previous) => ({ id: (previous?.id ?? 0) + 1, message, kind }))
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toast.kind === 'error' ? 10_000 : 5_000)
    return () => clearTimeout(timer)
  }, [toast])

  const Icon = toast?.kind === 'error' ? CircleAlert : CircleCheck

  return (
    <ToastContext value={show}>
      {children}
      {/* The live region is always present, so screen readers announce what is added to it. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-40 z-20 flex justify-center lg:bottom-6"
      >
        {toast && (
          <div
            key={toast.id}
            className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl py-1.5 pr-1.5 pl-3.5 text-white shadow-float ${toast.kind === 'error' ? 'bg-danger' : 'bg-navy'}`}
          >
            <Icon aria-hidden="true" size={18} className="shrink-0" />
            <p className="line-clamp-3 wrap-anywhere">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss message"
              className="grid size-9 shrink-0 place-items-center rounded-md hover:bg-white/15 focus-visible:outline-white"
            >
              <X aria-hidden="true" size={16} />
            </button>
          </div>
        )}
      </div>
    </ToastContext>
  )
}
