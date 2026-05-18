import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

const pageTitles = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/assets': 'Assets',
  '/vulnerabilities': 'Vulnerabilities',
  '/tasks': 'Tasks',
  '/reports': 'Reports',
  '/alerts': 'Alerts',
  '/users': 'Users',
  '/audit-logs': 'Audit Logs',
}

export default function Layout() {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] ?? 'CyberShield'

  return (
    <div className="flex h-screen overflow-hidden bg-cyber-950">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
