import { SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { buttonClass } from '../components/buttonStyles'
import { StandalonePage } from '../components/StandalonePage'
import { usePageTitle } from '../hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <StandalonePage
      icon={SearchX}
      title="Page not found"
      action={
        <Link to="/" className={buttonClass('primary')}>
          Go to DueMate
        </Link>
      }
    >
      The address may be mistyped, or the page may have moved.
    </StandalonePage>
  )
}
