import { NavLink, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Server,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Badge from './Badge'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assets', label: 'Assets', icon: Server },
  { to: '/vulnerabilities', label: 'Vulnerabilities', icon: ShieldAlert },
  { to: '/tasks', label: 'Tasks', icon: ClipboardList },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/alerts', label: 'Alerts', icon: AlertTriangle },
  { to: '/users', label: 'Users', icon: Users, adminOnly: true },
  { to: '/audit-logs', label: 'Audit Logs', icon: ScrollText, adminOnly: true },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const { user, logout, hasRole } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-cyber-700 bg-cyber-900">
      <div className="border-b border-cyber-700 px-5 py-5">
        <span className="text-lg font-bold tracking-tight text-white">🛡️ CyberShield</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems
          .filter((item) => !item.adminOnly || hasRole('admin'))
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-cyber-500/20 text-cyber-accent'
                    : 'text-slate-400 hover:bg-cyber-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}
      </nav>

      <div className="border-t border-cyber-700 p-4">
        <div className="mb-3 rounded-lg bg-cyber-800/60 px-3 py-2.5">
          <p className="truncate text-sm font-medium text-white">{user?.username}</p>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant={hasRole('admin') ? 'info' : 'default'}>{user?.role}</Badge>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-cyber-700 px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  )
}
