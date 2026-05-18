import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import ReportModal from '../components/ReportModal'
import Table from '../components/Table'

const TYPE_VARIANTS = {
  audit: 'info',
  assessment: 'warning',
  incident: 'danger',
}

const STATUS_VARIANTS = {
  draft: 'warning',
  final: 'success',
}

function typeBadge(t) {
  return (
    <Badge variant={TYPE_VARIANTS[t] ?? 'default'}>
      {t?.charAt(0).toUpperCase() + t?.slice(1)}
    </Badge>
  )
}

function statusBadge(s) {
  if (!s) return '—'
  return (
    <Badge variant={STATUS_VARIANTS[s] ?? 'default'}>
      {s.charAt(0).toUpperCase() + s.slice(1)}
    </Badge>
  )
}

export default function Reports() {
  const [reports, setReports] = useState([])
  const [vulnerabilities, setVulnerabilities] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [rRes, vRes] = await Promise.all([
        api.get('/reports'),
        api.get('/vulnerabilities'),
      ])
      setReports(rRes.data)
      setVulnerabilities(vRes.data)
    } catch {
      toast.error('Failed to load reports')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/reports/${deleteTarget.id}`)
      toast.success('Report deleted')
      setDeleteTarget(null)
      fetchData()
    } catch (err) {
      const msg = err.response?.data?.detail
      toast.error(typeof msg === 'string' ? msg : 'Failed to delete report')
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
      key: 'report_type',
      label: 'Type',
      render: (row) => typeBadge(row.report_type),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => statusBadge(row.status),
    },
    {
      key: 'vulns',
      label: 'Vulnerabilities',
      render: (row) => (
        <span className="text-slate-300">
          {(row.vulnerabilities ?? []).length} linked
        </span>
      ),
    },
    { key: 'created_by', label: 'Created By' },
    {
      key: 'created_at',
      label: 'Created',
      render: (row) => new Date(row.created_at).toLocaleString(),
    },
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
          <h2 className="text-lg font-semibold text-white">Reports</h2>
          <p className="text-sm text-slate-400">{reports.length} reports</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Report
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-cyber-700/60" />
          ))}
        </div>
      ) : (
        <Table columns={columns} data={reports} emptyMessage="No reports yet." />
      )}

      <ReportModal
        open={modalOpen}
        onClose={closeModal}
        report={editing}
        vulnerabilities={vulnerabilities}
        onSuccess={fetchData}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Report"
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
          Delete <span className="font-semibold text-white">{deleteTarget?.title}</span>? This
          cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
