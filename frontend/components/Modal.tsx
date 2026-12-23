import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { recoverLostFocus } from '../utils/focus'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
  /** An alert is a short question: the title is its text and there is no close button. */
  alert?: boolean
}

/** Built on the native dialog element, which traps focus and makes the page behind it inert. */
export function Modal({ title, onClose, children, alert = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => {
      dialog?.close()
      recoverLostFocus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      role={alert ? 'alertdialog' : undefined}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Browsers can force a close that onCancel cannot prevent, so keep React in step.
      onClose={(event) => {
        if (!event.currentTarget.open) onClose()
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-[10px] bg-white text-ink ${alert ? 'max-w-[380px] p-6' : 'max-w-md p-4'}`}
    >
      {alert ? (
        <h2 id={titleId} className="wrap-anywhere mt-3">
          {title}
        </h2>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="wrap-anywhere text-2xl font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mt-1 -mr-1 grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-page hover:text-ink"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
      )}
      {children}
    </dialog>
  )
}
