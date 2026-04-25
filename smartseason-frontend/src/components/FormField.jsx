// Reusable react-hook-form input that surfaces validation messages
export default function FormField({ label, name, type = 'text', register, error, options, as = 'input', ...rest }) {
  const id = `f-${name}`
  const Tag = as === 'select' ? 'select' : as === 'textarea' ? 'textarea' : 'input'
  return (
    <div className="mb-3">
      {label && <label htmlFor={id} className="form-label">{label}</label>}
      <Tag id={id} type={type} className={`form-${as === 'select' ? 'select' : 'control'} ${error ? 'is-invalid' : ''}`}
           {...register(name)} {...rest}>
        {as === 'select' && options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Tag>
      {error && <div className="invalid-feedback d-block">{error.message}</div>}
    </div>
  )
}
