export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="panel padded">
      <div className="muted">{label}</div>
    </div>
  )
}

