import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../api/axios'
import AssetModal from '../components/AssetModal'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import Table from '../components/Table'

const RISK_VARIANTS = {
  low: 'success',
  medium: 'warning',
  high: 'danger',
  critical: 'critical',
}

const STATUS_VARIANTS = {
  active: 'success',
  inactive: 'default',
}

function riskBadge(level) {
  return (
    <Badge variant={RISK_VARIANTS[level] ?? 'default'}>
      {level?.charAt(0).toUpperCase() + level?.slice(1)}
    </Badge>
  )
}

function statusBadge(status) {
  return (
    <Badge variant={STATUS_VARIANTS[status] ?? 'default'}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </Badge>
  )
}

export default function Assets() {
  const [assets, setAssets] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [riskFilter, setRiskFilter] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchAssets = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/assets')
      setAssets(data)
    } catch {
      toast.error('Failed to load assets')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAssets()
  }, [fetchAssets])

  const assetTypes = useMemo(() => {
    const types = new Set(assets.map((a) => a.asset_type).filter(Boolean))
    return Array.from(types).sort()
  }, [assets])

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch = asset.name.toLowerCase().includes(search.toLowerCase())
      const matchesType = !typeFilter || asset.asset_type === typeFilter
      const matchesRisk = !riskFilter || asset.risk_level === riskFilter
      return matchesSearch && matchesType && matchesRisk
    })
  }, [assets, search, typeFilter, riskFilter])

  const openCreate = () => {
    setEditingAsset(null)
    setModalOpen(true)
  }

  const openEdit = (asset) => {
    setEditingAsset(asset)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingAsset(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/assets/${deleteTarget.id}`)
      toast.success('Asset deleted successfully')
      setDeleteTarget(null)
      fetchAssets()
    } catch (err) {
      const message = err.response?.data?.detail
      toast.error(typeof message === 'string' ? message : 'Failed to delete asset')
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'asset_type', label: 'Type' },
    {
      key: 'ip_address',
      label: 'IP Address',
      render: (row) => row.ip_address || '—',
    },
    {
      key: 'os',
      label: 'OS',
      render: (row) => row.os || '—',
    },
    {
      key: 'risk_level',
      label: 'Risk',
      render: (row) => riskBadge(row.risk_level),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => statusBadge(row.status),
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
            aria-label={`Edit ${row.name}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            aria-label={`Delete ${row.name}`}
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
          <h2 className="text-lg font-semibold text-white">Asset Inventory</h2>
          <p className="text-sm text-slate-400">
            {filteredAssets.length} of {assets.length} assets
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyber-500 px-4 py-2 text-sm font-medium text-white hover:bg-cyber-400 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Asset
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-cyber-700 bg-cyber-900/50 p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name..."
            className="w-full rounded-lg border border-cyber-700 bg-cyber-800 py-2 pl-10 pr-3 text-sm text-white outline-none focus:border-cyber-500"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500"
        >
          <option value="">All types</option>
          {assetTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="rounded-lg border border-cyber-700 bg-cyber-800 px-3 py-2 text-sm text-white outline-none focus:border-cyber-500"
        >
          <option value="">All risk levels</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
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
          data={filteredAssets}
          emptyMessage="No assets match your filters."
        />
      )}

      <AssetModal
        open={modalOpen}
        onClose={closeModal}
        asset={editingAsset}
        onSuccess={fetchAssets}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Asset"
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
          <span className="font-semibold text-white">{deleteTarget?.name}</span>? This action
          cannot be undone.
        </p>
      </Modal>
    </div>
  )
}
