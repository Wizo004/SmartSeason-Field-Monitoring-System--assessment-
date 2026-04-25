// Admin: create or edit a field
import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import PageHeader from '../../components/PageHeader.jsx'
import { api } from '../../api/client.js'

const CROPS = ['Maize', 'Wheat', 'Rice', 'Beans', 'Tomato', 'Cassava']

export default function FieldEditor() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const nav = useNavigate()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: '', crop_type: 'Maize', planting_date: '', expected_harvest_date: '', location: '', area_hectares: 1 }
  })

  useEffect(() => {
    if (isEdit) api.getField(id).then((f) => reset({
      name: f.name, crop_type: f.crop_type,
      planting_date: f.planting_date, expected_harvest_date: f.expected_harvest_date,
      location: f.location, area_hectares: f.area_hectares,
    }))
  }, [id, isEdit, reset])

  const onSubmit = async (v) => {
    if (isEdit) await api.updateField(id, v)
    else await api.createField(v)
    nav('/admin/fields')
  }

  return (
    <>
      <PageHeader title={isEdit ? 'Edit field' : 'New field'} subtitle="Field details & timeline" />
      <div className="card">
        <div className="card-body">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Field name</label>
                <input className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                       {...register('name', { required: 'Required' })} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Crop type</label>
                <select className="form-select" {...register('crop_type', { required: true })}>
                  {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Planting date</label>
                <input type="date" className={`form-control ${errors.planting_date ? 'is-invalid' : ''}`}
                       {...register('planting_date', { required: 'Required' })} />
              </div>
              <div className="col-md-6">
                <label className="form-label">Expected harvest date</label>
                <input type="date" className={`form-control ${errors.expected_harvest_date ? 'is-invalid' : ''}`}
                       {...register('expected_harvest_date', { required: 'Required' })} />
              </div>
              <div className="col-md-8">
                <label className="form-label">Location</label>
                <input className="form-control" {...register('location')} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Area (ha)</label>
                <input type="number" step="0.1" className="form-control"
                       {...register('area_hectares', { valueAsNumber: true, min: 0 })} />
              </div>
            </div>
            <div className="mt-4">
              <button className="btn btn-primary" disabled={isSubmitting}>{isEdit ? 'Save changes' : 'Create field'}</button>
              <button type="button" className="btn btn-link" onClick={() => nav(-1)}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}
