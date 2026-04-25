// Login screen
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()
  const [err, setErr] = useState(null)

  const onSubmit = async (values) => {
    setErr(null)
    try {
      const me = await login(values.email, values.password)
      nav(me.role === 'admin' ? '/admin' : '/agent')
    } catch (e) {
      setErr(e.response?.data?.detail || 'Invalid email or password')
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="card auth-card">
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <i className="bi bi-flower3 fs-1 text-primary" />
            <h1 className="h3 brand-text">SmartSeason</h1>
            <p className="text-muted">Sign in to continue</p>
          </div>
          {err && <div className="alert alert-danger py-2">{err}</div>}
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                     {...register('email', { required: 'Email is required' })} />
              {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                     {...register('password', { required: 'Password is required' })} />
              {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
            </div>
            <button className="btn btn-primary w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="text-center mt-3 mb-0 small">
            No account? <Link to="/signup">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
