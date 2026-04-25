// =============================================================================
// API client — axios instance with JWT auth + token refresh interceptors.
// Adjust VITE_API_BASE_URL in .env if your backend isn't on the Vite proxy.
// =============================================================================
import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE_URL || '/api'
const ACCESS_KEY = 'ss_access'
const REFRESH_KEY = 'ss_refresh'

export const tokens = {
  get access()  { return localStorage.getItem(ACCESS_KEY) },
  get refresh() { return localStorage.getItem(REFRESH_KEY) },
  set({ access, refresh }) {
    if (access)  localStorage.setItem(ACCESS_KEY, access)
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
  },
  clear() {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },
}

export const http = axios.create({ baseURL: BASE, headers: { 'Content-Type': 'application/json' } })

// Attach access token to every request
http.interceptors.request.use((config) => {
  const t = tokens.access
  if (t) config.headers.Authorization = `Bearer ${t}`
  return config
})

// On 401, attempt one refresh; otherwise log out.
let refreshing = null
http.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry && tokens.refresh) {
      original._retry = true
      try {
        refreshing = refreshing || axios.post(`${BASE}/auth/token/refresh/`, { refresh: tokens.refresh })
        const { data } = await refreshing
        refreshing = null
        tokens.set({ access: data.access })
        original.headers.Authorization = `Bearer ${data.access}`
        return http(original)
      } catch (e) {
        refreshing = null
        tokens.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ---- API surface --------------------------------------------------------
export const api = {
  // Auth
  login:    (payload) => http.post('/auth/login/', payload).then(r => r.data),
  register: (payload) => http.post('/auth/register/', payload).then(r => r.data),
  logout:   (refresh) => http.post('/auth/logout/', { refresh }).then(r => r.data),
  me:       () => http.get('/auth/me/').then(r => r.data),

  // Fields
  listFields:   (params) => http.get('/fields/', { params }).then(r => r.data),
  getField:     (id) => http.get(`/fields/${id}/`).then(r => r.data),
  createField:  (payload) => http.post('/fields/', payload).then(r => r.data),
  updateField:  (id, payload) => http.patch(`/fields/${id}/`, payload).then(r => r.data),
  deleteField:  (id) => http.delete(`/fields/${id}/`).then(r => r.data),
  assignAgent:  (id, agent_id) => http.post(`/fields/${id}/assign/`, { agent_id }).then(r => r.data),

  // Updates
  listUpdates:   (params) => http.get('/updates/', { params }).then(r => r.data),
  createUpdate:  (payload) => http.post('/updates/', payload).then(r => r.data),

  // Agents / users
  listAgents: () => http.get('/users/agents/').then(r => r.data),
}
