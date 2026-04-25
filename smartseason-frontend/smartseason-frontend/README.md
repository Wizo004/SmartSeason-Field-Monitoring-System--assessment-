# SmartSeason Frontend

React 18 + Vite + Bootstrap 5 client for the SmartSeason Field Monitoring System.

## Folder structure
```
src/
  api/         # axios client + JWT interceptors
  components/  # reusable UI (PageHeader, StatCard, badges, etc.)
  context/     # AuthContext (signed-in user + tokens)
  hooks/       # useApi data-fetching hook
  layouts/     # AppLayout (sidebar + topbar shell)
  pages/
    admin/     # Admin dashboard, fields, agents, updates
    agent/     # Field-agent dashboard, fields, updates
    Login.jsx, Signup.jsx, NotFound.jsx
  routes/      # ProtectedRoute, RoleProtectedRoute
  services/    # Domain wrappers around the API
  utils/       # logger (captures console errors → downloadable JSON)
  App.jsx, main.jsx, index.css
```

## Setup
```bash
npm install
cp .env.example .env       # optional — only needed if backend is on a non-default URL
npm run dev
```
App runs at **http://localhost:5173**. The Vite dev server proxies `/api/*` to `http://localhost:8000` (Django backend).

## Environment
- `VITE_API_BASE_URL` — leave empty to use the Vite proxy. Set to e.g. `https://api.example.com/api` for production.

## Demo credentials
Use the seed credentials from the backend:
- Admin: `admin@smartseason.local` / `Admin123!`
- Agent: `agent@smartseason.local` / `Agent123!`
