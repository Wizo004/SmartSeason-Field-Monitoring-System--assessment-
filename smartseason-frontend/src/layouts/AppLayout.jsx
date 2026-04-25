// =============================================================================
// AppLayout — sidebar + topbar shell shown to authenticated users
// =============================================================================
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const ADMIN_NAV = [
  { to: '/admin',          label: 'Dashboard',  icon: 'speedometer2', end: true },
  { to: '/admin/fields',   label: 'Fields',     icon: 'map' },
  { to: '/admin/agents',   label: 'Agents',     icon: 'people' },
  { to: '/admin/updates',  label: 'Updates',    icon: 'clipboard-data' },
]
const AGENT_NAV = [
  { to: '/agent',          label: 'Dashboard',  icon: 'speedometer2', end: true },
  { to: '/agent/fields',   label: 'My Fields',  icon: 'map' },
  { to: '/agent/updates',  label: 'My Updates', icon: 'clipboard-data' },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const items = user?.role === 'admin' ? ADMIN_NAV : AGENT_NAV

  const handleLogout = async () => { await logout(); nav('/login') }

  return (
    <div className="container-fluid">
      <div className="row">
        {/* Sidebar (md+) */}
        <aside className="col-md-3 col-lg-2 d-none d-md-flex flex-column sidebar p-3">
          <Link to="/" className="d-flex align-items-center mb-4 text-decoration-none">
            <i className="bi bi-flower3 fs-3 me-2 text-primary" />
            <span className="brand-text fs-4">SmartSeason</span>
          </Link>
          <div className="text-uppercase small text-muted mb-2">{user?.role === 'admin' ? 'Admin' : 'Field Agent'}</div>
          <nav className="nav flex-column flex-grow-1">
            {items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.end} className="nav-link">
                <i className={`bi bi-${it.icon} me-2`} />{it.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-top pt-3">
            <div className="small text-muted">{user?.full_name}</div>
            <div className="small text-truncate mb-2">{user?.email}</div>
            <button className="btn btn-outline-secondary btn-sm w-100" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1" />Sign out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="col-12 col-md-9 col-lg-10 app-main">
          {/* Mobile topbar */}
          <div className="d-md-none d-flex justify-content-between align-items-center mb-3">
            <Link to="/" className="text-decoration-none">
              <span className="brand-text fs-5"><i className="bi bi-flower3 me-1" />SmartSeason</span>
            </Link>
            <button className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>Sign out</button>
          </div>

          <Outlet />

          {/* Mobile bottom nav */}
          <nav className="d-md-none fixed-bottom bg-white border-top d-flex justify-content-around py-2">
            {items.map((it) => (
              <NavLink key={it.to} to={it.to} end={it.end} className="text-center small text-decoration-none text-secondary">
                <div><i className={`bi bi-${it.icon} fs-5`} /></div>
                {it.label}
              </NavLink>
            ))}
          </nav>
          <div className="d-md-none" style={{ height: 70 }} />
        </main>
      </div>
    </div>
  )
}
