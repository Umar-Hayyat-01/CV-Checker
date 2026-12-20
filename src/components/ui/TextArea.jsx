import './Field.css'

export default function TextArea({ label, ...rest }) {
  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      <textarea className="field-control" {...rest} />
    </label>
  )
}
