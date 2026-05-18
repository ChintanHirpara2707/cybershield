import { useCallback, useEffect, useState } from 'react'
import { CheckCheck, MailOpen, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import Table from '../components/Table'

const SEVERITY_VARIANTS = {
  critical: 'critical',
  warning: 'warning',
  info: 'info',
}

function severityBadge(severity) {
  return (
    <Badge variant={SEVERITY_VARIANTS[severity] ?? 'default'}>
      {severity?.charAt(0).toUpperCase() + severity?.slice(1)}
    </Badge>
  )
}

function readBadge(isRead) {
  return isRead ? (
    <Badge variant="default">Read</Badge>
  ) : (
    <Badge variant="info">Unread</Badge>
  )
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  const fetchAlerts = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/alerts')
      setAlerts(data)
    } catch {
      toast.error('Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAlerts()
  }, [fetchAlerts])

  const markRead = async (id) => {
    try {
      await api.put(`/alerts/${id}/read`)
      toast.success('Marked as read')
      fetchAlerts()
    } catch (err) {
      const msg = err.response?.data?.detail
      toast.error(typeof msg === 'string' ? msg : 'Failed to update alert')
    }
  }

  const markAllRead = async () => {
    setMarkingAll(true)
    try {
      const { data } = await api.put('/alerts/mark-all-read')
      toast.success(data?.marked_read ? `Marked ${data.marked_read} as read` : 'No unread alerts')
      fetchAlerts()
    } catch (err) {
      const msg = err.response?.data?.detail
      toast.error(typeof msg === 'string' ? msg : 'Failed to mark all read')
    } finally {
      setMarkingAll(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/alerts/${deleteTarget.id}`)
      toast.success('Alert deleted')
      setDeleteTarget(null)
      fetchAlerts()
    } catch (err) {
      const msg = err.response?.data?.detail
      toast.error(typeof msg === 'string' ? msg : 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'title', label: 'Title' },
    {
      key: 'message',
      label: 'Message',
      render: (row) => (
        <span className="line-clamp-2 max-w-md text-slate-400">{row.message}</span>
      ),
    },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => severityBadge(row.severity),
    },
    {
      key: 'is_read',
      label: 'Status',
      render: (row) => readBadge(row.is_read),
    },
    {
      key: 'vulnerability_id',
      label: 'Vuln ID',
      render: (row) => row.vulnerability_id ?? '—',
    },
    {
      key: 'created_at',
      label: 'Created',
      render: (row) => new Date(row.created_at).toLocaleString(),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          {!row.is_read && (
            <button
              type="button"
              onClick={() => markRead(row.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-cyber-600 px-2 py-1 text-xs text-cyber-accent hover:bg-cyber-800"
            >
              <MailOpen className="h-3.5 w-3.5" />
              Mark read
            </button>
          )}
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2 py-1 text-xs text-red-400 hover:bg-red-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Alerts</h2>
          <p className="text-sm text-slate-400">{alerts.length} notifications</p>
        </div>
        <button
          type="button"
          onClick={markAllRead}
          disabled={markingAll}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyber-600 bg-cyber-800/50 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-cyber-800 disabled:opacity-50"
        >
          <CheckCheck className="h-4 w-4" />
          {markingAll ? 'Updating...' : 'Mark all read'}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-cyber-700/60" />
          ))}
        </div>
      ) : (
        <Table columns={columns} data={alerts} emptyMessage="No alerts." />
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Alert"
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
          Delete this alert: <span className="font-semibold text-white">{deleteTarget?.title}</span>
          ?
        </p>
      </Modal>
    </div>
  )
}
