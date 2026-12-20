import './ProgressBar.css'

export default function ProgressBar({ value, label }) {
  const percent = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div className="progress">
      <div className="progress-meta">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <progress value={percent} max="100" aria-label={label} />
    </div>
  )
}
