import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ClipboardList,
  Server,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../api/axios'
import Table from '../components/Table'
import Badge from '../components/Badge'
import { useAuth } from '../context/AuthContext'

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low']
const SEVERITY_COLORS = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#22c55e',
}
const RISK_COLORS = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#3b82f6',
}

function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-cyber-700/60 ${className}`} />
}

function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-cyber-700 bg-cyber-900/50 p-5">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-9 w-16" />
    </div>
  )
}

function ChartSkeleton({ height = 280 }) {
  return (
    <div className="rounded-xl border border-cyber-700 bg-cyber-900/50 p-5">
      <Skeleton className="mb-4 h-5 w-48" />
      <Skeleton style={{ height }} className="w-full" />
    </div>
  )
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="rounded-xl border border-cyber-700 bg-cyber-900/50 p-5 transition-colors hover:border-cyber-600">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-400">{label}</p>
        <div className={`rounded-lg p-2 ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-3xl font-bold text-white">{value}</p>
    </div>
  )
}

const auditColumns = [
  { key: 'action', label: 'Action' },
  { key: 'module', label: 'Module' },
  {
    key: 'description',
    label: 'Description',
    render: (row) => (
      <span className="line-clamp-1 max-w-xs">{row.description || '—'}</span>
    ),
  },
  { key: 'performed_by', label: 'User ID' },
  {
    key: 'created_at',
    label: 'Time',
    render: (row) => new Date(row.created_at).toLocaleString(),
  },
]

export default function Dashboard() {
  const { hasRole } = useAuth()
  const [loading, setLoading] = useState(true)
  const [assets, setAssets] = useState([])
  const [vulnerabilities, setVulnerabilities] = useState([])
  const [tasks, setTasks] = useState([])
  const [unreadAlerts, setUnreadAlerts] = useState([])
  const [auditLogs, setAuditLogs] = useState([])

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true)
      try {
        const requests = [
          api.get('/assets'),
          api.get('/vulnerabilities'),
          api.get('/tasks'),
          api.get('/alerts/unread'),
        ]

        if (hasRole('admin')) {
          requests.push(api.get('/audit-logs'))
        }

        const results = await Promise.allSettled(requests)

        if (results[0].status === 'fulfilled') setAssets(results[0].value.data)
        if (results[1].status === 'fulfilled') setVulnerabilities(results[1].value.data)
        if (results[2].status === 'fulfilled') setTasks(results[2].value.data)
        if (results[3].status === 'fulfilled') setUnreadAlerts(results[3].value.data)
        if (hasRole('admin') && results[4]?.status === 'fulfilled') {
          setAuditLogs(results[4].value.data.slice(0, 5))
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [hasRole])

  const openVulns = useMemo(
    () => vulnerabilities.filter((v) => v.status === 'open' || v.status === 'in_progress'),
    [vulnerabilities],
  )

  const criticalVulns = useMemo(
    () => openVulns.filter((v) => v.severity === 'critical'),
    [openVulns],
  )

  const openTasks = useMemo(
    () => tasks.filter((t) => t.status === 'open' || t.status === 'in_progress'),
    [tasks],
  )

  const severityChartData = useMemo(() => {
    const counts = SEVERITY_ORDER.reduce((acc, s) => ({ ...acc, [s]: 0 }), {})
    vulnerabilities.forEach((v) => {
      if (counts[v.severity] !== undefined) counts[v.severity] += 1
    })
    return SEVERITY_ORDER.map((name) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count: counts[name],
    }))
  }, [vulnerabilities])

  const riskChartData = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0, critical: 0 }
    assets.forEach((a) => {
      if (counts[a.risk_level] !== undefined) counts[a.risk_level] += 1
    })
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
  }, [assets])

  const statCards = [
    {
      label: 'Total Assets',
      value: assets.length,
      icon: Server,
      accent: 'bg-blue-500/20 text-blue-400',
    },
    {
      label: 'Open Vulnerabilities',
      value: openVulns.length,
      icon: ShieldAlert,
      accent: 'bg-amber-500/20 text-amber-400',
    },
    {
      label: 'Critical Vulns',
      value: criticalVulns.length,
      icon: ShieldCheck,
      accent: 'bg-red-500/20 text-red-400',
    },
    {
      label: 'Open Tasks',
      value: openTasks.length,
      icon: ClipboardList,
      accent: 'bg-violet-500/20 text-violet-400',
    },
    {
      label: 'Unread Alerts',
      value: unreadAlerts.length,
      icon: AlertTriangle,
      accent: 'bg-cyan-500/20 text-cyan-400',
    },
  ]

  const chartTooltipStyle = {
    backgroundColor: '#1a2332',
    border: '1px solid #243044',
    borderRadius: '8px',
    color: '#f1f5f9',
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((stat) => <StatCard key={stat.label} {...stat} />)}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {loading ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <div className="rounded-xl border border-cyber-700 bg-cyber-900/50 p-5">
              <h2 className="mb-4 text-lg font-semibold text-white">
                Vulnerabilities by Severity
              </h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={severityChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#243044" />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} allowDecimals={false} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {severityChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={SEVERITY_COLORS[entry.name.toLowerCase()] ?? '#3b82f6'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="rounded-xl border border-cyber-700 bg-cyber-900/50 p-5">
              <h2 className="mb-4 text-lg font-semibold text-white">Assets by Risk Level</h2>
              {riskChartData.length === 0 ? (
                <p className="flex h-[280px] items-center justify-center text-sm text-slate-500">
                  No asset data available
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={riskChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={3}
                    >
                      {riskChartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={RISK_COLORS[entry.name.toLowerCase()] ?? '#3b82f6'}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </>
        )}
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Audit Logs</h2>
          {!hasRole('admin') && (
            <Badge variant="warning">Admin only</Badge>
          )}
        </div>
        {loading ? (
          <div className="rounded-xl border border-cyber-700 bg-cyber-900/50 p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <Table
            columns={auditColumns}
            data={hasRole('admin') ? auditLogs : []}
            emptyMessage={
              hasRole('admin')
                ? 'No audit logs recorded yet.'
                : 'Audit logs are visible to administrators only.'
            }
          />
        )}
      </div>
    </div>
  )
}
