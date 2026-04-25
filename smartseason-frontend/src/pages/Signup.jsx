// Signup — defaults to field_agent role; admins are seeded by the backend
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { register: signup } = useAuth()
  const nav = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()
  const [err, setErr] = useState(null)

  const onSubmit = async (v) => {
    setErr(null)
    try {
      const me = await signup(v.full_name, v.email, v.password, 'field_agent')
      nav(me.role === 'admin' ? '/admin' : '/agent')
    } catch (e) {
      setErr(e.response?.data?.detail || 'Could not create account')
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <i className="bi bi-flower3 fs-1 text-primary" />
            <h1 className="h3 brand-text">Create your account</h1>
          </div>
          {err && <div className="alert alert-danger py-2">{err}</div>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="mb-3">
              <label className="form-label">Full name</label>
              <input className={`form-control ${errors.full_name ? 'is-invalid' : ''}`}
                     {...register('full_name', { required: 'Required' })} />
              {errors.full_name && <div className="invalid-feedback">{errors.full_name.message}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                     {...register('email', { required: 'Required' })} />
              {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                     {...register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 characters' } })} />
              {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
            </div>
            <button className="btn btn-primary w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create account'}
            </button>
          </form>
          <p className="text-center mt-3 mb-0 small">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
