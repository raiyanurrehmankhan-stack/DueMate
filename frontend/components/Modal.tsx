import { X, type LucideIcon } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Priority } from '../types'
import { recoverLostFocus } from '../utils/focus'

const ACCENT: Record<Priority, string> = {
  High: 'border-t-6 border-high',
  Medium: 'border-t-6 border-medium',
  Low: 'border-t-6 border-low',
}

interface BaseModalProps {
  labelledBy: string
  describedBy?: string
  role?: 'alertdialog'
  onClose: () => void
  className: string
  children: ReactNode
}

/** Built on the native dialog element, which traps focus and makes the page behind it inert. */
export function BaseModal(props: BaseModalProps) {
  const { labelledBy, describedBy, role, onClose, className, children } = props
  const ref = useRef<HTMLDialogElement>(null)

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
      role={role}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // Browsers can force a close that onCancel cannot prevent, so keep React in step.
      onClose={(event) => {
        if (!event.currentTarget.open) onClose()
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] rounded-2xl bg-white text-ink shadow-float ${className}`}
    >
      {children}
    </dialog>
  )
}

interface ModalProps {
  title: string
  icon?: LucideIcon
  /** Adds a priority-coloured edge along the top. */
  accent?: Priority
  /** Buttons, kept in view while the content scrolls. */
  footer: ReactNode
  onClose: () => void
  children: ReactNode
}

export function Modal({ title, icon: Icon, accent, footer, onClose, children }: ModalProps) {
  const titleId = useId()
  return (
    <BaseModal
      labelledBy={titleId}
      onClose={onClose}
      className={`max-w-[540px] flex-col overflow-hidden open:flex ${accent ? ACCENT[accent] : ''}`}
    >
      <div className="flex shrink-0 items-start gap-3 border-b border-line px-5 py-4">
        {Icon && <Icon aria-hidden="true" size={24} className="mt-1.5 shrink-0 text-brand" />}
        <h2 id={titleId} className="min-w-0 flex-1 py-1 text-xl leading-snug font-bold wrap-anywhere">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-10 shrink-0 place-items-center rounded-lg border border-line text-muted hover:bg-page hover:text-ink"
        >
          <X aria-hidden="true" size={20} />
        </button>
      </div>
      <div className="min-h-0 overflow-y-auto px-5 py-4">{children}</div>
      <div className="flex shrink-0 flex-wrap justify-end gap-2.5 border-t border-line bg-page px-5 py-4">
        {footer}
      </div>
    </BaseModal>
  )
}
