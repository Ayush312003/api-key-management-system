import { useEffect, useState } from 'react'
import { getApiKeys, getSummary } from '../api/client'
import { getErrorMessage } from '../api/http'
import ErrorBanner from '../components/ErrorBanner'
import Loading from '../components/Loading'

function StatCard({ label, value }) {
  return (
    <div className="panel padded">
      <div className="muted" style={{ fontSize: 13 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, marginTop: 6, fontWeight: 700 }}>
        {value ?? '—'}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [keys, setKeys] = useState([])

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const [s, k] = await Promise.all([getSummary(), getApiKeys()])
        if (!mounted) return
        setSummary(
          s?.data || {
            totalRequests: 0,
            successfulRequests: 0,
            failedRequests: 0,
            rateLimitedRequests: 0,
            requestsToday: 0,
          },
        )
        setKeys(k?.data || [])
      } catch (err) {
        if (!mounted) return
        setError(getErrorMessage(err))
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <>
      <div className="topbar">
        <h1 className="h1">Dashboard</h1>
        <div className="muted" style={{ fontSize: 13 }}>
          Summary + keys
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <Loading label="Loading dashboard…" />
      ) : (
        <div className="grid" style={{ marginTop: 14 }}>
          <div className="col-4">
            <StatCard label="Total requests" value={summary?.totalRequests} />
          </div>
          <div className="col-4">
            <StatCard label="Requests today" value={summary?.requestsToday} />
          </div>
          <div className="col-4">
            <StatCard label="Successful (2xx)" value={summary?.successfulRequests} />
          </div>
          <div className="col-6">
            <StatCard label="Failed (4xx/5xx)" value={summary?.failedRequests} />
          </div>
          <div className="col-6">
            <StatCard label="Rate limited (429)" value={summary?.rateLimitedRequests} />
          </div>

          <div className="col-12">
            <div className="panel padded">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>API keys</div>
                  <div className="muted" style={{ fontSize: 13 }}>
                    `GET /api/v1/api-keys`
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 10, overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Prefix</th>
                      <th>Active</th>
                      <th>Last used</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keys.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="muted">
                          No API keys yet. Create one from the API Keys page.
                        </td>
                      </tr>
                    ) : (
                      keys.map((k) => (
                        <tr key={k._id}>
                          <td>{k.name}</td>
                          <td>{k.keyPrefix}</td>
                          <td>{k.isActive ? 'Yes' : 'No'}</td>
                          <td>{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : '—'}</td>
                          <td>{k.createdAt ? new Date(k.createdAt).toLocaleString() : '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

