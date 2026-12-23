import { useState } from 'react'
import { errorMessage } from '../utils/errors'
import { Button } from './Button'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  message: string
  /** Runs on OK. If it fails, the dialog stays open and shows why. */
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ConfirmDialog({ message, onConfirm, onClose }: ConfirmDialogProps) {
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
    <Modal alert title={message} onClose={onClose}>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4 flex justify-end gap-1.5">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={confirm} disabled={busy}>
          OK
        </Button>
      </div>
    </Modal>
  )
}
