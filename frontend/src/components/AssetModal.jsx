import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Modal from './Modal'

const RISK_LEVELS = ['low', 'medium', 'high', 'critical']
const STATUSES = ['active', 'inactive']

const defaultValues = {
  name: '',
  asset_type: '',
  ip_address: '',
  os: '',
  risk_level: 'low',
  status: 'active',
}

export default function AssetModal({ open, onClose, asset, onSuccess }) {
  const { user } = useAuth()
  const isEdit = Boolean(asset)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues })

  useEffect(() => {
    if (!open) return
    if (asset) {
      reset({
        name: asset.name,
        asset_type: asset.asset_type,
        ip_address: asset.ip_address ?? '',
        os: asset.os ?? '',
        risk_level: asset.risk_level,
        status: asset.status,
      })
    } else {
      reset(defaultValues)
    }
  }, [open, asset, reset])

  const onSubmit = async (data) => {
    const payload = {
      name: data.name.trim(),
      asset_type: data.asset_type.trim(),
      ip_address: data.ip_address?.trim() || null,
      os: data.os?.trim() || null,
      risk_level: data.risk_level,
      status: data.status,
    }

    try {
      if (isEdit) {
        await api.put(`/assets/${asset.id}`, payload)
        toast.success('Asset updated successfully')
      } else {
        await api.post('/assets', { ...payload, owner_id: user.id })
        toast.success('Asset created successfully')
      }
      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(
        typeof message === 'string' ? message : `Failed to ${isEdit ? 'update' : 'create'} asset`,
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Asset' : 'Add Asset'}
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
            form="asset-form"
            disabled={isSubmitting}
            className="rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>
      }
    >
      <form id="asset-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-slate-400">Name *</label>
          <input
            {...register('name', { required: 'Name is required', minLength: { value: 1, message: 'Name is required' } })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-slate-400">Asset Type *</label>
            <input
              {...register('asset_type', { required: 'Asset type is required' })}
              placeholder="server, workstation, network..."
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            />
            {errors.asset_type && (
              <p className="mt-1 text-xs text-red-400">{errors.asset_type.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-400">IP Address</label>
            <input
              {...register('ip_address')}
              placeholder="10.0.0.1"
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Operating System</label>
          <input
            {...register('os')}
            placeholder="Linux, Windows Server..."
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-slate-400">Risk Level</label>
            <select
              {...register('risk_level', { required: true })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            >
              {RISK_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)}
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
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </Modal>
  )
}
