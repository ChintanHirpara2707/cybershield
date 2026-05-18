import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, ChevronDown, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Badge from './Badge'

export default function Navbar({ title }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-cyber-700 bg-cyber-900/80 px-6 backdrop-blur">
      <h1 className="text-xl font-semibold text-white">{title}</h1>

      <div className="flex items-center gap-3">
        <Link
          to="/alerts"
          className="relative rounded-lg p-2 text-slate-400 transition-colors hover:bg-cyber-800 hover:text-cyber-accent"
          aria-label="Alerts"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-cyber-900" />
        </Link>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-lg border border-cyber-700 bg-cyber-800/50 px-3 py-1.5 text-sm text-slate-300 transition-colors hover:border-cyber-500/50 hover:text-white"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-cyber-500/20">
              <User className="h-4 w-4 text-cyber-accent" />
            </div>
            <span className="hidden max-w-[120px] truncate sm:inline">{user?.username}</span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </button>

          {open && (
            <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-cyber-700 bg-cyber-900 py-2 shadow-xl shadow-black/40">
              <div className="border-b border-cyber-700 px-4 py-3">
                <p className="truncate font-medium text-white">{user?.username}</p>
                <p className="mt-0.5 truncate text-xs text-slate-400">{user?.email}</p>
                <div className="mt-2">
                  <Badge variant={user?.role === 'admin' ? 'info' : 'default'}>{user?.role}</Badge>
                </div>
              </div>
              <div className="px-2 py-1">
                <Link
                  to="/alerts"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-cyber-800 hover:text-white"
                >
                  <Bell className="h-4 w-4" />
                  View alerts
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
