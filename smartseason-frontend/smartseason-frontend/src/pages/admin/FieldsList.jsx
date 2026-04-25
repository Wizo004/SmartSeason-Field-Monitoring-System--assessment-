// Admin: list / search / delete fields
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { StatusBadge, StageBadge } from '../../components/StatusBadge.jsx'
import AssignAgentDialog from './AssignAgentDialog.jsx'

export default function FieldsList() {
  const { data, loading, refetch } = useApi(() => api.listFields(), [])
  const [q, setQ] = useState('')
  const [assignFor, setAssignFor] = useState(null)

  const fields = (data || []).filter(f =>
    !q || f.name.toLowerCase().includes(q.toLowerCase()) || f.crop_type.toLowerCase().includes(q.toLowerCase())
  )

  const onDelete = async (id) => {
    if (!confirm('Delete this field?')) return
    await api.deleteField(id); refetch()
  }

  return (
    <>
      <PageHeader title="Fields" subtitle="Create, assign and monitor fields">
        <Link to="/admin/fields/new" className="btn btn-primary"><i className="bi bi-plus-lg me-1" />New field</Link>
      </PageHeader>

      <div className="mb-3">
        <input className="form-control" placeholder="Search by name or crop"
               value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr>
              <th>Name</th><th>Crop</th><th>Status</th><th>Stage</th><th>Agent</th><th>Planted</th><th></th>
            </tr></thead>
            <tbody>
              {loading && <tr><td colSpan="7" className="text-center py-3">Loading…</td></tr>}
              {!loading && fields.length === 0 && (
                <tr><td colSpan="7"><EmptyState icon="map" title="No fields yet" message="Create one to get started." /></td></tr>
              )}
              {fields.map(f => (
                <tr key={f.id}>
                  <td><Link to={`/admin/fields/${f.id}`} className="text-decoration-none">{f.name}</Link></td>
                  <td>{f.crop_type}</td>
                  <td><StatusBadge status={f.computed_status} /></td>
                  <td><StageBadge stage={f.current_stage} /></td>
                  <td>{f.assigned_agent_name || <span className="text-muted">Unassigned</span>}</td>
                  <td>{f.planting_date}</td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setAssignFor(f)}>
                      <i className="bi bi-person-plus" />
                    </button>
                    <Link to={`/admin/fields/${f.id}`} className="btn btn-sm btn-outline-secondary me-1">
                      <i className="bi bi-pencil" />
                    </Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(f.id)}>
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {assignFor && (
        <AssignAgentDialog field={assignFor} onClose={() => setAssignFor(null)} onAssigned={() => { setAssignFor(null); refetch() }} />
      )}
    </>
  )
}
