import { Link } from 'react-router-dom'
import { ShieldOff } from 'lucide-react'

export default function Forbidden() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 text-center">
      <ShieldOff className="mb-4 h-16 w-16 text-amber-500/80" aria-hidden />
      <p className="text-6xl font-bold tracking-tight text-white">403</p>
      <h1 className="mt-2 text-xl font-semibold text-slate-200">Access denied</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        You do not have permission to view this page. Contact an administrator if you need access.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-lg bg-cyber-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-cyber-400 transition-colors"
      >
        Back to dashboard
      </Link>
    </div>
  )
}
