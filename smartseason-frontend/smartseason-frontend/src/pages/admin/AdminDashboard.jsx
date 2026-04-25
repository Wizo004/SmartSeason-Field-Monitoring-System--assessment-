// Admin overview — KPI cards + recent updates
import { Link } from 'react-router-dom'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import StatCard from '../../components/StatCard.jsx'
import { StatusBadge, StageBadge } from '../../components/StatusBadge.jsx'

export default function AdminDashboard() {
  const fields = useApi(() => api.listFields(), [])
  const updates = useApi(() => api.listUpdates({ limit: 10 }), [])
  const agents = useApi(() => api.listAgents(), [])

  const list = fields.data || []
  const counts = {
    total: list.length,
    on_track: list.filter(f => f.computed_status === 'on_track').length,
    at_risk:  list.filter(f => f.computed_status === 'at_risk').length,
    delayed:  list.filter(f => f.computed_status === 'delayed').length,
  }

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Season overview at a glance">
        <Link to="/admin/fields/new" className="btn btn-primary"><i className="bi bi-plus-lg me-1" />New field</Link>
      </PageHeader>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard icon="map" label="Total Fields" value={counts.total} tone="primary" /></div>
        <div className="col-6 col-lg-3"><StatCard icon="check-circle" label="On Track" value={counts.on_track} tone="success" /></div>
        <div className="col-6 col-lg-3"><StatCard icon="exclamation-triangle" label="At Risk" value={counts.at_risk} tone="warning" /></div>
        <div className="col-6 col-lg-3"><StatCard icon="x-octagon" label="Delayed" value={counts.delayed} tone="danger" /></div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card">
            <div className="card-header bg-white"><strong>Recent updates</strong></div>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead><tr><th>Field</th><th>Agent</th><th>Stage</th><th>Notes</th></tr></thead>
                <tbody>
                  {(updates.data || []).slice(0, 8).map(u => (
                    <tr key={u.id}>
                      <td>{u.field_name}</td>
                      <td>{u.agent_name}</td>
                      <td><StageBadge stage={u.stage} /></td>
                      <td className="text-truncate" style={{ maxWidth: 240 }}>{u.notes}</td>
                    </tr>
                  ))}
                  {(!updates.loading && (updates.data || []).length === 0) && (
                    <tr><td colSpan="4" className="text-center text-muted py-3">No updates yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="card">
            <div className="card-header bg-white"><strong>Active agents</strong></div>
            <ul className="list-group list-group-flush">
              {(agents.data || []).slice(0, 6).map(a => (
                <li key={a.id} className="list-group-item d-flex justify-content-between">
                  <span>{a.full_name}</span>
                  <span className="text-muted small">{a.assigned_fields_count ?? 0} fields</span>
                </li>
              ))}
              {(!agents.loading && (agents.data || []).length === 0) && (
                <li className="list-group-item text-center text-muted">No agents yet</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
