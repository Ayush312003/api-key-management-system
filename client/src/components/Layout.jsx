import { NavLink, Outlet } from 'react-router-dom'
import { clearToken } from '../auth/token'

export default function Layout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">API Key Manager</div>
        <div className="muted" style={{ fontSize: 13 }}>
          JWT dashboard (developer view)
        </div>

        <nav className="nav" aria-label="Main">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/api-keys">API Keys</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>

        <div style={{ marginTop: 16 }}>
          <button
            className="btn danger"
            onClick={() => {
              clearToken()
              window.location.assign('/login')
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

