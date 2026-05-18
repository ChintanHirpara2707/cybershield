import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { Lock, Mail, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login, isAuthenticated, loading } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const onSubmit = async ({ identifier, password }) => {
    try {
      await login(identifier.trim(), password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      const detail = err.response?.data?.detail
      if (!err.response) {
        toast.error(
          'Cannot reach the API. Start the backend (uvicorn) and use http://localhost:5173 or http://127.0.0.1:5173',
        )
      } else if (typeof detail === 'string') {
        toast.error(detail)
      } else {
        toast.error('Invalid email or password')
      }
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cyber-950 p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyber-500/10 via-cyber-950 to-cyber-950" />
      <div className="pointer-events-none absolute -left-32 top-1/4 h-64 w-64 rounded-full bg-cyber-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-64 w-64 rounded-full bg-cyber-accent/10 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-cyber-700/80 bg-cyber-900/90 p-8 shadow-2xl shadow-black/40 backdrop-blur-sm">
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-cyber-500/20 ring-1 ring-cyber-500/30">
              <Shield className="h-8 w-8 text-cyber-accent" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">CyberShield</h1>
            <p className="mt-1 text-sm text-slate-400">Sign in to your security dashboard</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label htmlFor="identifier" className="mb-1.5 block text-sm font-medium text-slate-400">
                Email or username
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  {...register('identifier', {
                    required: 'Email or username is required',
                    minLength: { value: 3, message: 'At least 3 characters' },
                  })}
                  className="w-full rounded-lg border border-cyber-700 bg-cyber-800/80 py-2.5 pl-10 pr-3 text-white placeholder-slate-500 outline-none transition-colors focus:border-cyber-500 focus:ring-1 focus:ring-cyber-500/50"
                  placeholder="admin or admin@cybershield.com"
                />
              </div>
              {errors.identifier && (
                <p className="mt-1.5 text-xs text-red-400">{errors.identifier.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  {...register('password', { required: 'Password is required' })}
                  className="w-full rounded-lg border border-cyber-700 bg-cyber-800/80 py-2.5 pl-10 pr-3 text-white placeholder-slate-500 outline-none transition-colors focus:border-cyber-500 focus:ring-1 focus:ring-cyber-500/50"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-gradient-to-r from-cyber-500 to-cyber-400 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyber-500/25 transition-all hover:from-cyber-400 hover:to-cyber-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
