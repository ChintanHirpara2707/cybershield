import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../api/axios'
import Modal from './Modal'

const ROLES = ['admin', 'analyst', 'viewer']

const defaultValues = {
  username: '',
  email: '',
  role: 'viewer',
  is_active: true,
  password: '',
}

export default function UserModal({ open, onClose, user, onSuccess }) {
  const isEdit = Boolean(user)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues })

  useEffect(() => {
    if (!open) return
    if (user) {
      reset({
        username: user.username,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        password: '',
      })
    } else {
      reset({ ...defaultValues, password: '' })
    }
  }, [open, user, reset])

  const onSubmit = async (data) => {
    try {
      if (isEdit) {
        const payload = {
          username: data.username.trim(),
          email: data.email.trim(),
          role: data.role,
          is_active: Boolean(data.is_active),
        }
        if (data.password?.trim()) {
          payload.password = data.password.trim()
        }
        await api.put(`/users/${user.id}`, payload)
        toast.success('User updated successfully')
      } else {
        const { data: newUser } = await api.post('/auth/register', {
          username: data.username.trim(),
          email: data.email.trim(),
          password: data.password.trim(),
          role: data.role,
        })
        if (data.is_active === false) {
          await api.put(`/users/${newUser.id}`, { is_active: false })
        }
        toast.success('User created successfully')
      }
      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(
        typeof message === 'string' ? message : `Failed to ${isEdit ? 'update' : 'create'} user`,
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit User' : 'Add User'}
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
            form="user-form"
            disabled={isSubmitting}
            className="rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>
      }
    >
      <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-slate-400">Username *</label>
          <input
            {...register('username', { required: 'Username is required', minLength: 3 })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
          {errors.username && (
            <p className="mt-1 text-xs text-red-400">{errors.username.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Email *</label>
          <input
            type="email"
            {...register('email', { required: 'Email is required' })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
          {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Role</label>
          <select
            {...register('role', { required: true })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active"
            {...register('is_active', { valueAsBoolean: true })}
            className="rounded border-cyber-600"
          />
          <label htmlFor="is_active" className="text-sm text-slate-300">
            Active account
          </label>
        </div>

        {!isEdit && (
          <div>
            <label className="mb-1 block text-sm text-slate-400">Password * (min 8 characters)</label>
            <input
              type="password"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Min 8 characters' },
              })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
              autoComplete="new-password"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>
        )}

        {isEdit && (
          <div>
            <label className="mb-1 block text-sm text-slate-400">New password (optional)</label>
            <input
              type="password"
              {...register('password', {
                validate: (v) => !v || v.length >= 8 || 'Min 8 characters if set',
              })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
              placeholder="Leave blank to keep current"
              autoComplete="new-password"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
            )}
          </div>
        )}
      </form>
    </Modal>
  )
}
