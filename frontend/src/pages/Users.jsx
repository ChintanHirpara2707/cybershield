import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import Table from '../components/Table'
import UserModal from '../components/UserModal'

const ROLE_VARIANTS = {
  admin: 'info',
  analyst: 'warning',
  viewer: 'default',
}

function roleBadge(role) {
  return (
    <Badge variant={ROLE_VARIANTS[role] ?? 'default'}>
      {role?.charAt(0).toUpperCase() + role?.slice(1)}
    </Badge>
  )
}

function activeBadge(active) {
  return active ? (
    <Badge variant="success">Active</Badge>
  ) : (
    <Badge variant="danger">Inactive</Badge>
  )
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/users')
      setUsers(data)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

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
      await api.delete(`/users/${deleteTarget.id}`)
      toast.success('User deleted')
      setDeleteTarget(null)
      fetchUsers()
    } catch (err) {
      const msg = err.response?.data?.detail
      toast.error(typeof msg === 'string' ? msg : 'Failed to delete user')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'username', label: 'Username' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (row) => roleBadge(row.role),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (row) => activeBadge(row.is_active),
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-cyber-800 hover:text-cyber-accent transition-colors"
            aria-label={`Edit ${row.username}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            aria-label={`Delete ${row.username}`}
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
          <h2 className="text-lg font-semibold text-white">Users</h2>
          <p className="text-sm text-slate-400">Administrator access</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-cyber-700/60" />
          ))}
        </div>
      ) : (
        <Table columns={columns} data={users} emptyMessage="No users found." />
      )}

      <UserModal open={modalOpen} onClose={closeModal} user={editing} onSuccess={fetchUsers} />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete User"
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
          Permanently delete <span className="font-semibold text-white">{deleteTarget?.username}</span>
          ? This cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
