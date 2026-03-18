import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div style={{ padding: 24 }}>
      <div className="panel padded" style={{ maxWidth: 560, margin: '0 auto' }}>
        <h1 className="h1" style={{ marginBottom: 8 }}>
          Page not found
        </h1>
        <p className="muted" style={{ marginBottom: 12 }}>
          The route you requested does not exist.
        </p>
        <Link className="btn" to="/dashboard">
          Go to Dashboard
        </Link>
      </div>
    </div>
  )
}

