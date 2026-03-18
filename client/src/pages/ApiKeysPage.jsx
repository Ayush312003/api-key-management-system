import { useCallback, useEffect, useMemo, useState } from 'react'
import { createApiKey, getApiKeys, revokeApiKey } from '../api/client'
import { getErrorMessage } from '../api/http'
import ErrorBanner from '../components/ErrorBanner'
import Loading from '../components/Loading'

export default function ApiKeysPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [keys, setKeys] = useState([])
  const [newName, setNewName] = useState('')
  const [createdKey, setCreatedKey] = useState(null)

  const keysSorted = useMemo(() => {
    return [...keys].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [keys])

  const refresh = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const res = await getApiKeys()
      setKeys(res?.data || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function onCreate(e) {
    e.preventDefault()
    setError('')
    setCreatedKey(null)
    setSaving(true)
    try {
      const res = await createApiKey({ name: newName })
      setCreatedKey(res?.data || null)
      setNewName('')
      await refresh()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function onRevoke(id) {
    if (!confirm('Revoke this API key? This cannot be undone.')) return
    setError('')
    try {
      await revokeApiKey(id)
      await refresh()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  return (
    <>
      <div className="topbar">
        <h1 className="h1">API Keys</h1>
        <div className="muted" style={{ fontSize: 13 }}>
          Create / list / revoke
        </div>
      </div>

      <ErrorBanner message={error} />

      <div className="grid" style={{ marginTop: 14 }}>
        <div className="col-12">
          <div className="panel padded">
            <div style={{ fontWeight: 700 }}>Create new key</div>
            <div className="muted" style={{ fontSize: 13 }}>
              `POST /api/v1/api-keys` (raw key is shown once)
            </div>

            <form onSubmit={onCreate} style={{ marginTop: 10 }}>
              <div className="row" style={{ alignItems: 'stretch' }}>
                <input
                  className="input"
                  placeholder="Key name (e.g. Production)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <button className="btn" disabled={saving || !newName.trim()}>
                  {saving ? 'Creating…' : 'Create'}
                </button>
              </div>
            </form>

            {createdKey?.key ? (
              <div style={{ marginTop: 12 }} className="panel padded">
                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                  Save this API key now
                </div>
                <div className="muted" style={{ fontSize: 13, marginBottom: 8 }}>
                  You will not be able to view it again.
                </div>
                <input className="input" readOnly value={createdKey.key} />
              </div>
            ) : null}
          </div>
        </div>

        <div className="col-12">
          {loading ? (
            <Loading label="Loading API keys…" />
          ) : (
            <div className="panel padded">
              <div style={{ fontWeight: 700 }}>Your API keys</div>
              <div className="muted" style={{ fontSize: 13 }}>
                `GET /api/v1/api-keys`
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
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {keysSorted.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="muted">
                          No keys yet.
                        </td>
                      </tr>
                    ) : (
                      keysSorted.map((k) => (
                        <tr key={k._id}>
                          <td>{k.name}</td>
                          <td>{k.keyPrefix}</td>
                          <td>{k.isActive ? 'Yes' : 'No'}</td>
                          <td>{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : '—'}</td>
                          <td>{k.createdAt ? new Date(k.createdAt).toLocaleString() : '—'}</td>
                          <td style={{ width: 1, whiteSpace: 'nowrap' }}>
                            <button
                              className="btn danger"
                              onClick={() => onRevoke(k._id)}
                            >
                              Revoke
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

