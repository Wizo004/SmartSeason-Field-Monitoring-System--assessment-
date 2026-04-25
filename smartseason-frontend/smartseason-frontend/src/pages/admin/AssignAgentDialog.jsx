// Modal-style dialog to assign an agent to a field
import { useEffect, useState } from 'react'
import { api } from '../../api/client.js'

export default function AssignAgentDialog({ field, onClose, onAssigned }) {
  const [agents, setAgents] = useState([])
  const [agentId, setAgentId] = useState(field.assigned_agent || '')
  const [busy, setBusy] = useState(false)

  useEffect(() => { api.listAgents().then(setAgents) }, [])

  const submit = async () => {
    setBusy(true)
    try { await api.assignAgent(field.id, agentId); onAssigned?.() }
    finally { setBusy(false) }
  }

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Assign agent — {field.name}</h5>
              <button className="btn-close" onClick={onClose} />
            </div>
            <div className="modal-body">
              <label className="form-label">Field agent</label>
              <select className="form-select" value={agentId} onChange={e => setAgentId(e.target.value)}>
                <option value="">— Select —</option>
                {agents.map(a => <option key={a.id} value={a.id}>{a.full_name} ({a.email})</option>)}
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-link" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" disabled={!agentId || busy} onClick={submit}>Assign</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  )
}
