import { LoaderCircle, TriangleAlert } from 'lucide-react'
import { Button } from './Button'

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2.5 py-12 text-muted">
      <LoaderCircle aria-hidden="true" size={22} className="animate-spin text-brand" />
      {label}…
    </p>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="panel px-4 py-8 text-center">
      <span className="mx-auto mb-3 grid size-14 place-items-center rounded-full bg-high-tint text-danger">
        <TriangleAlert aria-hidden="true" size={26} />
      </span>
      <p className="text-lg font-bold">This could not be loaded</p>
      <p className="mt-1 mb-4 text-muted">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
