import { useEffect, useState } from 'react'
import { getSummary, getTopEndpoints } from '../api/client'
import { getErrorMessage } from '../api/http'
import ErrorBanner from '../components/ErrorBanner'
import Loading from '../components/Loading'

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState(null)
  const [top, setTop] = useState([])

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const [s, t] = await Promise.all([getSummary(), getTopEndpoints()])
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
        setTop(t?.data || [])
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
        <h1 className="h1">Analytics</h1>
        <div className="muted" style={{ fontSize: 13 }}>
          `GET /api/v1/analytics/*`
        </div>
      </div>

      <ErrorBanner message={error} />

      {loading ? (
        <Loading label="Loading analytics…" />
      ) : (
        <div className="grid" style={{ marginTop: 14 }}>
          <div className="col-4">
            <div className="panel padded">
              <div className="muted" style={{ fontSize: 13 }}>
                Total requests
              </div>
              <div style={{ fontSize: 28, marginTop: 6, fontWeight: 700 }}>
                {summary?.totalRequests ?? '—'}
              </div>
            </div>
          </div>
          <div className="col-4">
            <div className="panel padded">
              <div className="muted" style={{ fontSize: 13 }}>
                Requests today
              </div>
              <div style={{ fontSize: 28, marginTop: 6, fontWeight: 700 }}>
                {summary?.requestsToday ?? '—'}
              </div>
            </div>
          </div>
          <div className="col-4">
            <div className="panel padded">
              <div className="muted" style={{ fontSize: 13 }}>
                Successful (2xx)
              </div>
              <div style={{ fontSize: 28, marginTop: 6, fontWeight: 700 }}>
                {summary?.successfulRequests ?? '—'}
              </div>
            </div>
          </div>
          <div className="col-6">
            <div className="panel padded">
              <div className="muted" style={{ fontSize: 13 }}>
                Failed (4xx/5xx)
              </div>
              <div style={{ fontSize: 28, marginTop: 6, fontWeight: 700 }}>
                {summary?.failedRequests ?? '—'}
              </div>
            </div>
          </div>
          <div className="col-6">
            <div className="panel padded">
              <div className="muted" style={{ fontSize: 13 }}>
                Rate limited (429)
              </div>
              <div style={{ fontSize: 28, marginTop: 6, fontWeight: 700 }}>
                {summary?.rateLimitedRequests ?? '—'}
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="panel padded">
              <div style={{ fontWeight: 700 }}>Top endpoints</div>
              <div className="muted" style={{ fontSize: 13 }}>
                `GET /api/v1/analytics/top-endpoints`
              </div>

              <div style={{ marginTop: 10, overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Endpoint</th>
                      <th>Requests</th>
                    </tr>
                  </thead>
                  <tbody>
                    {top.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="muted">
                          No request logs yet. Hit `GET /api/v1/data` using an API key to generate traffic.
                        </td>
                      </tr>
                    ) : (
                      top.map((row) => (
                        <tr key={row.endpoint}>
                          <td>{row.endpoint}</td>
                          <td>{row.count}</td>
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

