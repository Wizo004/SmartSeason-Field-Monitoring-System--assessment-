// Agent: history of updates I've submitted
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { StageBadge } from '../../components/StatusBadge.jsx'

export default function MyUpdates() {
  const { data, loading } = useApi(() => api.listUpdates({ mine: 1 }), [])
  const updates = data || []

  return (
    <>
      <PageHeader title="My updates" subtitle="Everything you've submitted" />
      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead><tr><th>When</th><th>Field</th><th>Stage</th><th>Notes</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="4" className="text-center py-3">Loading…</td></tr>}
              {!loading && updates.length === 0 && (
                <tr><td colSpan="4"><EmptyState icon="clipboard-data" title="No updates yet" /></td></tr>
              )}
              {updates.map(u => (
                <tr key={u.id}>
                  <td>{new Date(u.created_at).toLocaleString()}</td>
                  <td>{u.field_name}</td>
                  <td><StageBadge stage={u.stage} /></td>
                  <td>{u.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
