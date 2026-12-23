import { House, Users } from 'lucide-react'
import type { NavItem } from '../components/Navigation'
import { Layout } from './Layout'

const NAV: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: House, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
]

export function AdminLayout() {
  return (
    <Layout
      userName="Admin"
      userDetail="Administrator"
      tagline="Admin panel"
      home="/admin"
      navItems={NAV}
    />
  )
}
