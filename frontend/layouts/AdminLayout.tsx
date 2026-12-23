import { House, Users } from 'lucide-react'
import type { NavItem } from '../components/Navigation'
import { useAuth } from '../hooks/useAuth'
import { Layout } from './Layout'

const NAV: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: House, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
]

export function AdminLayout() {
  const { session } = useAuth()
  if (session?.role !== 'admin') return null
  return (
    <Layout
      userName={session.admin.name}
      userDetail="Administrator"
      tagline="Admin panel"
      home="/admin"
      navItems={NAV}
    />
  )
}
