import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import Table from '../components/Table'
import TaskModal from '../components/TaskModal'
import { useAuth } from '../context/AuthContext'

const PRIORITY_VARIANTS = {
  critical: 'critical',
  high: 'danger',
  medium: 'warning',
  low: 'success',
}

const STATUS_VARIANTS = {
  open: 'info',
  in_progress: 'warning',
  completed: 'success',
}

function priorityBadge(priority) {
  return (
    <Badge variant={PRIORITY_VARIANTS[priority] ?? 'default'}>
      {priority?.charAt(0).toUpperCase() + priority?.slice(1)}
    </Badge>
  )
}

function statusBadge(status) {
  const label =
    status === 'in_progress' ? 'In progress' : status?.charAt(0).toUpperCase() + status?.slice(1)
  return <Badge variant={STATUS_VARIANTS[status] ?? 'default'}>{label}</Badge>
}

function formatDue(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString()
}

export default function Tasks() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [vulnerabilities, setVulnerabilities] = useState([])
  const [assignees, setAssignees] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [tRes, vRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/vulnerabilities'),
      ])
      setTasks(tRes.data)
      setVulnerabilities(vRes.data)

      try {
        const { data } = await api.get('/users')
        setAssignees(data)
      } catch {
        if (user) {
          setAssignees([user])
        } else {
          setAssignees([])
        }
      }
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const assigneeLabel = useCallback(
    (userId) => {
      const u = assignees.find((x) => x.id === userId)
      return u ? u.username : `#${userId}`
    },
    [assignees],
  )

  const vulnLabel = useCallback(
    (vulnId) => {
      const v = vulnerabilities.find((x) => x.id === vulnId)
      return v ? `${v.title} (#${v.id})` : `#${vulnId}`
    },
    [vulnerabilities],
  )

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const okStatus = !statusFilter || t.status === statusFilter
      const okPriority = !priorityFilter || t.priority === priorityFilter
      return okStatus && okPriority
    })
  }, [tasks, statusFilter, priorityFilter])

  const openCreate = () => {
    setEditingTask(null)
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditingTask(row)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingTask(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/tasks/${deleteTarget.id}`)
      toast.success('Task deleted successfully')
      setDeleteTarget(null)
      fetchData()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(typeof message === 'string' ? message : 'Failed to delete task')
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
      key: 'priority',
      label: 'Priority',
      render: (row) => priorityBadge(row.priority),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => statusBadge(row.status),
    },
    {
      key: 'due_date',
      label: 'Due',
      render: (row) => <span className="text-slate-300">{formatDue(row.due_date)}</span>,
    },
    {
      key: 'vulnerability_id',
      label: 'Vulnerability',
      render: (row) => vulnLabel(row.vulnerability_id),
    },
    {
      key: 'assigned_to',
      label: 'Assignee',
      render: (row) => assigneeLabel(row.assigned_to),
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
            aria-label={`Delete ${row.title}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ]

  const canAdd = vulnerabilities.length > 0 && assignees.length > 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Tasks</h2>
          <p className="text-sm text-slate-400">
            {filtered.length} of {tasks.length} tasks
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!canAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4 sm:flex-row">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500 sm:min-w-[180px]"
        >
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500 sm:min-w-[180px]"
        >
          <option value="">All priorities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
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
          emptyMessage="No tasks match your filters."
        />
      )}

      <TaskModal
        open={modalOpen}
        onClose={closeModal}
        task={editingTask}
        vulnerabilities={vulnerabilities}
        users={assignees}
        onSuccess={fetchData}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Task"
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
