import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Modal from './Modal'

const REPORT_TYPES = ['audit', 'assessment', 'incident']
const STATUSES = ['draft', 'final']

const defaultValues = {
  title: '',
  description: '',
  report_type: 'audit',
  status: 'draft',
}

export default function ReportModal({ open, onClose, report, vulnerabilities, onSuccess }) {
  const { user } = useAuth()
  const isEdit = Boolean(report)
  const [vulnIds, setVulnIds] = useState([])

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues })

  useEffect(() => {
    if (!open) return
    if (report) {
      reset({
        title: report.title,
        description: report.description ?? '',
        report_type: report.report_type,
        status: report.status,
      })
      setVulnIds((report.vulnerabilities ?? []).map((v) => v.id))
    } else {
      reset(defaultValues)
      setVulnIds([])
    }
  }, [open, report, reset])

  const toggleVuln = (id) => {
    setVulnIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const onSubmit = async (data) => {
    const payload = {
      title: data.title.trim(),
      description: data.description?.trim() || null,
      report_type: data.report_type,
      status: data.status,
      vuln_ids: vulnIds,
    }

    try {
      if (isEdit) {
        await api.put(`/reports/${report.id}`, payload)
        toast.success('Report updated successfully')
      } else {
        await api.post('/reports', { ...payload, created_by: user.id })
        toast.success('Report created successfully')
      }
      onSuccess()
      onClose()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(
        typeof message === 'string' ? message : `Failed to ${isEdit ? 'update' : 'create'} report`,
      )
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Report' : 'Add Report'}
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
            form="report-form"
            disabled={isSubmitting}
            className="rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </button>
        </div>
      }
    >
      <form id="report-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            <label className="mb-1 block text-sm text-slate-400">Report type</label>
            <select
              {...register('report_type', { required: true })}
              className="w-full rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-white outline-none focus:border-cyber-500"
            >
              {REPORT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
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

        <div>
          <label className="mb-2 block text-sm text-slate-400">Linked vulnerabilities</label>
          <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-cyber-700 bg-cyber-800/50 p-3">
            {vulnerabilities.length === 0 ? (
              <p className="text-sm text-slate-500">No vulnerabilities available.</p>
            ) : (
              vulnerabilities.map((v) => (
                <label
                  key={v.id}
                  className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-cyber-800"
                >
                  <input
                    type="checkbox"
                    checked={vulnIds.includes(v.id)}
                    onChange={() => toggleVuln(v.id)}
                    className="mt-1 rounded border-cyber-600"
                  />
                  <span className="text-sm text-slate-300">
                    <span className="font-medium text-white">{v.title}</span>
                    <span className="ml-2 text-slate-500">#{v.id}</span>
                  </span>
                </label>
              ))
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">{vulnIds.length} selected</p>
        </div>
      </form>
    </Modal>
  )
}
