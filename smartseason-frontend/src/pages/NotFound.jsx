import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="auth-wrapper">
      <div className="text-center">
        <h1 className="display-1 brand-text">404</h1>
        <p className="text-muted">Page not found</p>
        <Link to="/" className="btn btn-primary">Back home</Link>
      </div>
    </div>
  )
}
