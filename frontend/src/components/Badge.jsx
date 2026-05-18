const variants = {
  default: 'bg-cyber-700 text-slate-200',
  info: 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/30',
  success: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30',
  warning: 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30',
  danger: 'bg-red-500/20 text-red-300 ring-1 ring-red-500/30',
  critical: 'bg-red-600/30 text-red-200 ring-1 ring-red-500/50',
}

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant] ?? variants.default} ${className}`}
    >
      {children}
    </span>
  )
}
