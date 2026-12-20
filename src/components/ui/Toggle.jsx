import './Toggle.css'

export default function Toggle({ label, checked, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={onChange} />
      <span className="toggle-track" />
      <span>{label}</span>
    </label>
  )
}
