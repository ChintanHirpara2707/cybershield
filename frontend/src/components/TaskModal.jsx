import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Modal from './Modal'

const PRIORITIES = ['low', 'medium', 'high', 'critical']
const STATUSES = ['open', 'in_progress', 'completed']

function toDatetimeLocalValue(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const defaultValues = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'open',
  due_date: '',
  vulnerability_id: '',
  assigned_to: '',
}

export default function TaskModal({ open, onClose, task, vulnerabilities, users, onSuccess }) {
  const isEdit = Boolean(task)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues })

  useEffect(() => {
    if (!open) return
    if (task) {
      reset({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
        status: task.status,
        due_date: toDatetimeLocalValue(task.due_date),
        vulnerability_id: String(task.vulnerability_id),
        assigned_to: String(task.assigned_to),
      })
    } else {
      reset({
        ...defaultValues,
        vulnerability_id: vulnerabilities.length ? String(vulnerabilities[0].id) : '',
        assigned_to: users.length ? String(users[0].id) : '',
      })
    }
  }, [open, task, vulnerabilities, users, reset])

  const onSubmit = async (data) => {
    const vulnId = Number(data.vulnerability_id)
    const assigneeId = Number(data.assigned_to)
    if (!Number.isFinite(vulnId) || vulnId < 1) {
      toast.error('Select a vulnerability')
      return
    }
    if (!Number.isFinite(assigneeId) || assigneeId < 1) {
      toast.error('Select an assignee')
      return
    }

    const payload = {
      title: data.title.trim(),
      description: data.description?.trim() || null,
      priority: data.priority,
      status: data.status,
      due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
      vulnerability_id: vulnId,
      assigned_to: assigneeId,
    }

    try {
      if (isEdit) {
        await api.put(`/tasks/${task.id}`, payload)
        toast.success('Task updated successfully')
      } else {
        await api.post('/tasks', payload)
        toast.success('Task created successfully')
      }
      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(
        typeof message === 'string' ? message : `Failed to ${isEdit ? 'update' : 'create'} task`,
      )
    }
  }

  const canSubmit = vulnerabilities.length > 0 && users.length > 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Task' : 'Add Task'}
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-cyber-700 px-4 py-2 text-sm text-slate-400 hover:bg-cyber-800 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="task-form"
            disabled={isSubmitting || !canSubmit}
            className="rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>
      }
    >
      <form id="task-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-slate-400">Title *</label>
          <input
            {...register('title', { required: 'Title is required' })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
          {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Description</label>
          <textarea
            rows={3}
            {...register('description')}
            className="w-full resize-y rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-slate-400">Priority</label>
            <select
              {...register('priority', { required: true })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-400">Status</label>
            <select
              {...register('status', { required: true })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === 'in_progress' ? 'In progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Due date</label>
          <input
            type="datetime-local"
            {...register('due_date')}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Vulnerability *</label>
          <select
            {...register('vulnerability_id', { required: 'Select a vulnerability' })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            disabled={!vulnerabilities.length}
          >
            {vulnerabilities.length === 0 ? (
              <option value="">No vulnerabilities</option>
            ) : (
              vulnerabilities.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.title} (#{v.id})
                </option>
              ))
            )}
          </select>
          {errors.vulnerability_id && (
            <p className="mt-1 text-xs text-red-400">{errors.vulnerability_id.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Assigned to *</label>
          <select
            {...register('assigned_to', { required: 'Select an assignee' })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            disabled={!users.length}
          >
            {users.length === 0 ? (
              <option value="">No users available</option>
            ) : (
              users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.email})
                </option>
              ))
            )}
          </select>
          {errors.assigned_to && (
            <p className="mt-1 text-xs text-red-400">{errors.assigned_to.message}</p>
          )}
        </div>
      </form>
    </Modal>
  )
}
