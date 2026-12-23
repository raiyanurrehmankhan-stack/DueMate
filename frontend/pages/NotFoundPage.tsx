import { Link } from 'react-router'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-8 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-1 mb-4 text-muted">The address may be mistyped, or the page may have moved.</p>
      <p>
        <Link
          to="/"
          className="inline-flex min-h-10 items-center rounded-md bg-brand px-3 text-white hover:bg-brand-dark"
        >
          Go to DueMate
        </Link>
      </p>
    </main>
  )
}
