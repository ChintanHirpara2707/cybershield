import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import Table from '../components/Table'
import VulnModal from '../components/VulnModal'

const SEVERITY_VARIANTS = {
  critical: 'critical',
  high: 'danger',
  medium: 'warning',
  low: 'success',
}

function severityBadge(severity) {
  return (
    <Badge variant={SEVERITY_VARIANTS[severity] ?? 'default'}>
      {severity?.charAt(0).toUpperCase() + severity?.slice(1)}
    </Badge>
  )
}

function formatStatus(status) {
  if (!status) return '—'
  return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function Vulnerabilities() {
  const [vulnerabilities, setVulnerabilities] = useState([])
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingVuln, setEditingVuln] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [vRes, aRes] = await Promise.all([
        api.get('/vulnerabilities'),
        api.get('/assets'),
      ])
      setVulnerabilities(vRes.data)
      setAssets(aRes.data)
    } catch {
      toast.error('Failed to load vulnerabilities')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filtered = useMemo(() => {
    return vulnerabilities.filter((v) => {
      const matchesSeverity = !severityFilter || v.severity === severityFilter
      const matchesStatus = !statusFilter || v.status === statusFilter
      return matchesSeverity && matchesStatus
    })
  }, [vulnerabilities, severityFilter, statusFilter])

  const assetLabel = useCallback(
    (assetId) => {
      const a = assets.find((x) => x.id === assetId)
      return a ? `${a.name} (#${a.id})` : `#${assetId}`
    },
    [assets],
  )

  const openCreate = () => {
    setEditingVuln(null)
    setModalOpen(true)
  }

  const openEdit = (v) => {
    setEditingVuln(v)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingVuln(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/vulnerabilities/${deleteTarget.id}`)
      toast.success('Vulnerability deleted successfully')
      setDeleteTarget(null)
      fetchData()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(typeof message === 'string' ? message : 'Failed to delete vulnerability')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'title', label: 'Title' },
    {
      key: 'description',
      label: 'Description',
      render: (row) => (
        <span className="line-clamp-2 max-w-xs text-slate-400">{row.description || '—'}</span>
      ),
    },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => severityBadge(row.severity),
    },
    {
      key: 'cve_id',
      label: 'CVE',
      render: (row) => row.cve_id || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className="text-slate-300">{formatStatus(row.status)}</span>,
    },
    {
      key: 'asset_id',
      label: 'Asset',
      render: (row) => assetLabel(row.asset_id),
    },
    { key: 'reported_by', label: 'Reported By' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-cyber-800 hover:text-cyber-accent transition-colors"
            aria-label={`Edit ${row.title}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            aria-label={`Delete ${row.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Vulnerabilities</h2>
          <p className="text-sm text-slate-400">
            {filtered.length} of {vulnerabilities.length} records
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!assets.length}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Vulnerability
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4 sm:flex-row">
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500 sm:min-w-[180px]"
        >
          <option value="">All severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500 sm:min-w-[180px]"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-cyber-700/60" />
          ))}
        </div>
      ) : (
        <Table
          columns={columns}
          data={filtered}
          emptyMessage="No vulnerabilities match your filters."
        />
      )}

      <VulnModal
        open={modalOpen}
        onClose={closeModal}
        vulnerability={editingVuln}
        assets={assets}
        onSuccess={fetchData}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Vulnerability"
        footer={
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="rounded-lg border border-cyber-700 px-4 py-2 text-sm text-slate-400 hover:bg-cyber-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-white">{deleteTarget?.title}</span>? This action
          cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
