import './Field.css'

export default function Input({ label, hint, ...rest }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      <input className="field-control" {...rest} />
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}
