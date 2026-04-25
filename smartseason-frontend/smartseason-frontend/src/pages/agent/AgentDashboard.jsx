// Field agent overview
import { Link } from 'react-router-dom'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import StatCard from '../../components/StatCard.jsx'
import { StatusBadge } from '../../components/StatusBadge.jsx'

export default function AgentDashboard() {
  const fields = useApi(() => api.listFields(), [])
  const updates = useApi(() => api.listUpdates({ mine: 1 }), [])
  const list = fields.data || []

  return (
    <>
      <PageHeader title="My dashboard" subtitle="Your assigned fields & recent activity" />
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard icon="map" label="My Fields" value={list.length} /></div>
        <div className="col-6 col-lg-3"><StatCard icon="check-circle" tone="success" label="On Track" value={list.filter(f=>f.computed_status==='on_track').length} /></div>
        <div className="col-6 col-lg-3"><StatCard icon="exclamation-triangle" tone="warning" label="At Risk" value={list.filter(f=>f.computed_status==='at_risk').length} /></div>
        <div className="col-6 col-lg-3"><StatCard icon="clipboard-data" tone="primary" label="My Updates" value={(updates.data||[]).length} /></div>
      </div>

      <div className="card">
        <div className="card-header bg-white d-flex justify-content-between">
          <strong>My fields</strong>
          <Link to="/agent/fields" className="small">View all</Link>
        </div>
        <ul className="list-group list-group-flush">
          {list.slice(0,5).map(f => (
            <li key={f.id} className="list-group-item d-flex justify-content-between align-items-center">
              <Link to={`/agent/fields/${f.id}`} className="text-decoration-none">{f.name} — <span className="text-muted">{f.crop_type}</span></Link>
              <StatusBadge status={f.computed_status} />
            </li>
          ))}
          {list.length === 0 && <li className="list-group-item text-center text-muted">No fields assigned yet</li>}
        </ul>
      </div>
    </>
  )
}
