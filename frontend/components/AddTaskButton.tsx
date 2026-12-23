import { Plus } from 'lucide-react'
import { useTasks } from '../hooks/useTasks'
import { Button } from './Button'

/** For page headers on wide screens. Small screens have the floating button instead. */
export function AddTaskButton({ onBanner = false }: { onBanner?: boolean }) {
  const { openAdd } = useTasks()
  return (
    <Button
      variant={onBanner ? 'outline' : 'primary'}
      onClick={openAdd}
      className={`shrink-0 max-lg:hidden ${onBanner ? 'border-transparent! text-brand-dark!' : ''}`}
    >
      <Plus aria-hidden="true" size={18} />
      Add task
    </Button>
  )
}

export function FloatingAddTaskButton() {
  const { openAdd } = useTasks()
  return (
    <button
      type="button"
      onClick={openAdd}
      className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-action px-5 font-semibold text-white shadow-float hover:brightness-90 lg:hidden"
    >
      <Plus aria-hidden="true" size={20} />
      Add task
    </button>
  )
}
