import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Table from '../components/Table'

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const [moduleInput, setModuleInput] = useState('')
  const [fromInput, setFromInput] = useState('')
  const [toInput, setToInput] = useState('')

  const [appliedModule, setAppliedModule] = useState('')
  const [appliedFrom, setAppliedFrom] = useState('')
  const [appliedTo, setAppliedTo] = useState('')

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (appliedModule.trim()) params.module = appliedModule.trim()
      if (appliedFrom) params.from_date = appliedFrom
      if (appliedTo) params.to_date = appliedTo
      const { data } = await api.get('/audit-logs', { params })
      setLogs(data)
    } catch {
      toast.error('Failed to load audit logs')
    } finally {
      setLoading(false)
    }
  }, [appliedModule, appliedFrom, appliedTo])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  const modules = useMemo(() => {
    const set = new Set(logs.map((l) => l.module).filter(Boolean))
    return Array.from(set).sort()
  }, [logs])

  const applyFilters = () => {
    setAppliedModule(moduleInput.trim())
    setAppliedFrom(fromInput)
    setAppliedTo(toInput)
  }

  const clearFilters = () => {
    setModuleInput('')
    setFromInput('')
    setToInput('')
    setAppliedModule('')
    setAppliedFrom('')
    setAppliedTo('')
  }

  const columns = [
    { key: 'created_at', label: 'Time', render: (row) => new Date(row.created_at).toLocaleString() },
    { key: 'action', label: 'Action' },
    { key: 'module', label: 'Module' },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="line-clamp-2 max-w-md text-slate-400">{row.description || '—'}</span>
      ),
    },
    { key: 'ip_address', label: 'IP', render: (row) => row.ip_address || '—' },
    { key: 'performed_by', label: 'User ID' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-white">Audit Logs</h2>
        <p className="text-sm text-slate-400">Read-only · {logs.length} entries</p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4 lg:flex-row lg:flex-wrap lg:items-end">
        <div className="min-w-[200px] flex-1">
          <label className="mb-1 block text-xs text-slate-500">Module (exact match)</label>
          <input
            type="text"
            value={moduleInput}
            onChange={(e) => setModuleInput(e.target.value)}
            placeholder="e.g. assets, auth"
            list="audit-module-suggestions"
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500"
          />
          <datalist id="audit-module-suggestions">
            {modules.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">From date</label>
          <input
            type="date"
            value={fromInput}
            onChange={(e) => setFromInput(e.target.value)}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">To date</label>
          <input
            type="date"
            value={toInput}
            onChange={(e) => setToInput(e.target.value)}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500"
          />
        </div>
        <button
          type="button"
          onClick={applyFilters}
          className="rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={clearFilters}
          className="rounded-lg border border-cyber-600 px-4 py-2 text-sm text-slate-400 hover:bg-cyber-800"
        >
          Clear
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-cyber-700/60" />
          ))}
        </div>
      ) : (
        <Table columns={columns} data={logs} emptyMessage="No audit logs match your filters." />
      )}
    </div>
  )
}
