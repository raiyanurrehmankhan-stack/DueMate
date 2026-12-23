import { Button } from './Button'

export function LoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <p role="status" className="py-10 text-center text-muted">
      {label}…
    </p>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-danger bg-white px-4 py-8 text-center">
      <p className="text-lg font-bold">This could not be loaded</p>
      <p className="mt-1 mb-4 text-muted">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
