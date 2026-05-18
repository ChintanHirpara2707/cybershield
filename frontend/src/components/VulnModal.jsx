import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Modal from './Modal'

const SEVERITIES = ['critical', 'high', 'medium', 'low']
const STATUSES = ['open', 'in_progress', 'resolved']

const defaultValues = {
  title: '',
  description: '',
  severity: 'medium',
  cve_id: '',
  status: 'open',
  asset_id: '',
}

export default function VulnModal({ open, onClose, vulnerability, assets, onSuccess }) {
  const { user } = useAuth()
  const isEdit = Boolean(vulnerability)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues })

  useEffect(() => {
    if (!open) return
    if (vulnerability) {
      reset({
        title: vulnerability.title,
        description: vulnerability.description ?? '',
        severity: vulnerability.severity,
        cve_id: vulnerability.cve_id ?? '',
        status: vulnerability.status,
        asset_id: String(vulnerability.asset_id),
      })
    } else {
      reset({
        ...defaultValues,
        asset_id: assets.length ? String(assets[0].id) : '',
      })
    }
  }, [open, vulnerability, assets, reset])

  const onSubmit = async (data) => {
    const assetId = Number(data.asset_id)
    if (!Number.isFinite(assetId) || assetId < 1) {
      toast.error('Select a valid asset')
      return
    }

    const payload = {
      title: data.title.trim(),
      description: data.description?.trim() || null,
      severity: data.severity,
      cve_id: data.cve_id?.trim() || null,
      status: data.status,
      asset_id: assetId,
    }

    try {
      if (isEdit) {
        await api.put(`/vulnerabilities/${vulnerability.id}`, payload)
        toast.success('Vulnerability updated successfully')
      } else {
        await api.post('/vulnerabilities', {
          ...payload,
          reported_by: user.id,
        })
        toast.success('Vulnerability created successfully')
      }
      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(
        typeof message === 'string'
          ? message
          : `Failed to ${isEdit ? 'update' : 'create'} vulnerability`,
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Vulnerability' : 'Add Vulnerability'}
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
            form="vuln-form"
            disabled={isSubmitting || (!isEdit && !assets.length)}
            className="rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>
      }
    >
      <form id="vuln-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            placeholder="Details, reproduction steps..."
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm text-slate-400">Severity</label>
            <select
              {...register('severity', { required: true })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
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
                  {s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">CVE ID</label>
          <input
            {...register('cve_id', { maxLength: { value: 50, message: 'Max 50 characters' } })}
            placeholder="CVE-2024-0001"
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
          />
          {errors.cve_id && <p className="mt-1 text-xs text-red-400">{errors.cve_id.message}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-400">Asset *</label>
          <select
            {...register('asset_id', { required: 'Select an asset' })}
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            disabled={!assets.length}
          >
            {assets.length === 0 ? (
              <option value="">No assets available</option>
            ) : (
              assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.asset_type})
                </option>
              ))
            )}
          </select>
          {errors.asset_id && (
            <p className="mt-1 text-xs text-red-400">{errors.asset_id.message}</p>
          )}
        </div>
      </form>
    </Modal>
  )
}
