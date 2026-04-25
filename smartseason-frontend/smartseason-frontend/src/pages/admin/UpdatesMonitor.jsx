// Admin: live feed of all submitted updates
import { useEffect } from 'react'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import { StageBadge } from '../../components/StatusBadge.jsx'

export default function UpdatesMonitor() {
  const { data, loading, refetch } = useApi(() => api.listUpdates(), [])
  // Refresh every 15s
  useEffect(() => { const t = setInterval(refetch, 15000); return () => clearInterval(t) }, [refetch])
  const updates = data || []

  return (
    <>
      <PageHeader title="Updates monitor" subtitle="Live feed from field agents" />
      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead><tr><th>When</th><th>Field</th><th>Agent</th><th>Stage</th><th>Notes</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="5" className="text-center py-3">Loading…</td></tr>}
              {!loading && updates.length === 0 && (
                <tr><td colSpan="5"><EmptyState icon="clipboard-data" title="No updates yet" /></td></tr>
              )}
              {updates.map(u => (
                <tr key={u.id}>
                  <td>{new Date(u.created_at).toLocaleString()}</td>
                  <td>{u.field_name}</td>
                  <td>{u.agent_name}</td>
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
