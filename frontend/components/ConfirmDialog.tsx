import type { LucideIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { errorMessage } from '../utils/errors'
import { Button } from './Button'
import { BaseModal } from './Modal'

interface ConfirmDialogProps {
  icon: LucideIcon
  title: string
  message: string
  confirmLabel: string
  /** Leave out for actions that remove something. */
  positive?: boolean
  /** Runs when confirmed. If it fails, the dialog stays open and shows why. */
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { icon: Icon, title, message, confirmLabel, positive = false, onConfirm, onClose } = props
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (reason) {
      setError(errorMessage(reason))
      setBusy(false)
    }
  }

  return (
    <BaseModal
      role="alertdialog"
      labelledBy={`${id}-title`}
      describedBy={`${id}-message`}
      onClose={onClose}
      className="max-w-[420px] overflow-y-auto p-6 text-center"
    >
      <span
        className={`mx-auto grid size-16 place-items-center rounded-full ${positive ? 'bg-low-tint text-low-text' : 'bg-high-tint text-danger'}`}
      >
        <Icon aria-hidden="true" size={30} />
      </span>
      <h2 id={`${id}-title`} className="mt-4 text-2xl leading-snug font-bold wrap-anywhere">
        {title}
      </h2>
      <p id={`${id}-message`} className="mt-2 wrap-anywhere text-muted">
        {message}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant={positive ? 'primary' : 'dangerSolid'} onClick={confirm} disabled={busy}>
          {confirmLabel}
        </Button>
      </div>
    </BaseModal>
  )
}
