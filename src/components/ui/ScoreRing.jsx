import { useEffect, useState } from 'react'
import './ScoreRing.css'

const RADIUS = 42
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function ScoreRing({ value, label }) {
  const [shown, setShown] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value ?? 0))
    return () => cancelAnimationFrame(frame)
  }, [value])

  return (
    <div className="ring">
      <div className="ring-body">
        <svg className="ring-svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle className="ring-track" cx="50" cy="50" r={RADIUS} />
          <circle className="ring-fill" cx="50" cy="50" r={RADIUS} strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE - (shown / 100) * CIRCUMFERENCE} />
        </svg>
        <span className="ring-value">{value === null || value === undefined ? 'N/A' : Math.round(value)}</span>
      </div>
      <p className="ring-label">{label}</p>
    </div>
  )
}
