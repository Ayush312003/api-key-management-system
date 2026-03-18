import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { login } from '../api/client'
import { getErrorMessage } from '../api/http'
import { isLoggedIn, setToken } from '../auth/token'
import ErrorBanner from '../components/ErrorBanner'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoggedIn()) navigate(from, { replace: true })
  }, [from, navigate])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await login({ email, password })
      if (res?.token) setToken(res.token)
      navigate(from, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '64px auto', padding: '0 16px' }}>
      <div className="panel padded">
        <div className="topbar" style={{ marginBottom: 10 }}>
          <h1 className="h1">Login</h1>
          <div className="muted" style={{ fontSize: 13 }}>
            `/api/v1/auth/login`
          </div>
        </div>

        <p className="muted" style={{ marginBottom: 14, fontSize: 13 }}>
          Use your developer account credentials. Token is stored in{' '}
          <code>localStorage</code>.
        </p>

        <ErrorBanner message={error} />

        <form onSubmit={onSubmit} style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 10 }}>
            <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
              Email
            </div>
            <input
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <div className="muted" style={{ fontSize: 13, marginBottom: 6 }}>
              Password
            </div>
            <input
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button className="btn" disabled={loading || !email || !password}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}

