// Agent: field detail + submit a new progress update
import { useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useApi } from '../../hooks/useApi.js'
import { api } from '../../api/client.js'
import PageHeader from '../../components/PageHeader.jsx'
import { StatusBadge, StageBadge } from '../../components/StatusBadge.jsx'

const STAGES = ['planted','germinated','vegetative','flowering','harvested']

export default function FieldDetail() {
  const { id } = useParams()
  const field = useApi(() => api.getField(id), [id])
  const updates = useApi(() => api.listUpdates({ field: id }), [id])
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { stage: 'planted', notes: '' },
  })

  const onSubmit = async (v) => {
    await api.createUpdate({ field: id, stage: v.stage, notes: v.notes })
    reset({ stage: v.stage, notes: '' })
    updates.refetch(); field.refetch()
  }

  if (field.loading || !field.data) return <div>Loading…</div>
  const f = field.data

  return (
    <>
      <PageHeader title={f.name} subtitle={`${f.crop_type} • ${f.location || '—'}`}>
        <StatusBadge status={f.computed_status} />
      </PageHeader>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card">
            <div className="card-body">
              <h2 className="h6">Field info</h2>
              <ul className="list-unstyled mb-0 small">
                <li><strong>Current stage:</strong> <StageBadge stage={f.current_stage} /></li>
                <li><strong>Planted:</strong> {f.planting_date}</li>
                <li><strong>Expected harvest:</strong> {f.expected_harvest_date}</li>
                <li><strong>Area:</strong> {f.area_hectares} ha</li>
              </ul>
            </div>
          </div>

          <div className="card mt-3">
            <div className="card-body">
              <h2 className="h6">Submit progress update</h2>
              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-2">
                  <label className="form-label">Stage</label>
                  <select className="form-select" {...register('stage', { required: true })}>
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Notes</label>
                  <textarea rows="3" className={`form-control ${errors.notes ? 'is-invalid' : ''}`}
                            {...register('notes', { required: 'Add some notes' })} />
                  {errors.notes && <div className="invalid-feedback">{errors.notes.message}</div>}
                </div>
                <button className="btn btn-primary" disabled={isSubmitting}>Submit update</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card">
            <div className="card-header bg-white"><strong>History</strong></div>
            <ul className="list-group list-group-flush">
              {(updates.data || []).map(u => (
                <li key={u.id} className="list-group-item">
                  <div className="d-flex justify-content-between">
                    <div><StageBadge stage={u.stage} /> <span className="small text-muted ms-2">{new Date(u.created_at).toLocaleString()}</span></div>
                    <span className="small text-muted">{u.agent_name}</span>
                  </div>
                  <div className="mt-1">{u.notes}</div>
                </li>
              ))}
              {(updates.data || []).length === 0 && <li className="list-group-item text-center text-muted">No updates yet</li>}
            </ul>
          </div>
        </div>
      </div>
    </>
  )
}
