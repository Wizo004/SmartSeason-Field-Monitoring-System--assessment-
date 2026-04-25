// =============================================================================
// App routes — public, admin, and field-agent areas with role-based protection
// =============================================================================
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'

import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import NotFound from './pages/NotFound.jsx'

import AppLayout from './layouts/AppLayout.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import RoleProtectedRoute from './routes/RoleProtectedRoute.jsx'

import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import FieldsList from './pages/admin/FieldsList.jsx'
import FieldEditor from './pages/admin/FieldEditor.jsx'
import AgentsList from './pages/admin/AgentsList.jsx'
import UpdatesMonitor from './pages/admin/UpdatesMonitor.jsx'

import AgentDashboard from './pages/agent/AgentDashboard.jsx'
import MyFields from './pages/agent/MyFields.jsx'
import FieldDetail from './pages/agent/FieldDetail.jsx'
import MyUpdates from './pages/agent/MyUpdates.jsx'

// Send the user to their role's dashboard, or to login if signed out.
function Landing() {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-4">Loading…</div>
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'admin' ? '/admin' : '/agent'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          {/* Admin */}
          <Route element={<RoleProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/fields" element={<FieldsList />} />
            <Route path="/admin/fields/new" element={<FieldEditor />} />
            <Route path="/admin/fields/:id" element={<FieldEditor />} />
            <Route path="/admin/agents" element={<AgentsList />} />
            <Route path="/admin/updates" element={<UpdatesMonitor />} />
          </Route>

          {/* Field Agent */}
          <Route element={<RoleProtectedRoute roles={['field_agent']} />}>
            <Route path="/agent" element={<AgentDashboard />} />
            <Route path="/agent/fields" element={<MyFields />} />
            <Route path="/agent/fields/:id" element={<FieldDetail />} />
            <Route path="/agent/updates" element={<MyUpdates />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
