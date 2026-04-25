// Admin: list registered field agents
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import EmptyState from '../../components/EmptyState.jsx'

export default function AgentsList() {
  const { data, loading } = useApi(() => api.listAgents(), [])
  const agents = data || []

  return (
    <>
      <PageHeader title="Agents" subtitle="All registered field agents" />
      <div className="card">
        <div className="table-responsive">
          <table className="table mb-0 align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Assigned fields</th><th>Joined</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="4" className="text-center py-3">Loading…</td></tr>}
              {!loading && agents.length === 0 && (
                <tr><td colSpan="4"><EmptyState icon="people" title="No agents yet" /></td></tr>
              )}
              {agents.map(a => (
                <tr key={a.id}>
                  <td>{a.full_name}</td>
                  <td>{a.email}</td>
                  <td>{a.assigned_fields_count ?? 0}</td>
                  <td>{a.date_joined?.slice(0,10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
