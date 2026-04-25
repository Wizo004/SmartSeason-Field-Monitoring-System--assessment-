// Agent: grid of assigned fields
import { Link } from 'react-router-dom'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { StatusBadge, StageBadge } from '../../components/StatusBadge.jsx'

export default function MyFields() {
  const { data, loading } = useApi(() => api.listFields(), [])
  const fields = data || []

  return (
    <>
      <PageHeader title="My fields" subtitle="Tap a card to submit an update" />
      {loading && <div>Loading…</div>}
      {!loading && fields.length === 0 && <EmptyState icon="map" title="No fields assigned" message="An admin needs to assign you a field." />}
      <div className="row g-3">
        {fields.map(f => (
          <div className="col-md-6 col-lg-4" key={f.id}>
            <Link to={`/agent/fields/${f.id}`} className="text-decoration-none text-reset">
              <div className="card h-100 card-stat">
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-2">
                    <h2 className="h6 mb-0">{f.name}</h2>
                    <StatusBadge status={f.computed_status} />
                  </div>
                  <div className="text-muted small mb-3">{f.crop_type} • {f.location || '—'}</div>
                  <div className="d-flex justify-content-between">
                    <StageBadge stage={f.current_stage} />
                    <span className="small text-muted">Planted {f.planting_date}</span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </>
  )
}
