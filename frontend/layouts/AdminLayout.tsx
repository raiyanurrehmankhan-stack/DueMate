import { LayoutDashboard, Users } from 'lucide-react'
import type { NavItem } from '../components/Navigation'
import { Layout } from './Layout'

const NAV: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
]

export function AdminLayout() {
  return <Layout userLabel="Admin" home="/admin" navItems={NAV} />
}
