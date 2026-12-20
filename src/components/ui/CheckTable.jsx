import Badge from './Badge'
import './CheckTable.css'

export default function CheckTable({ rows }) {
  return (
    <ul className="checks">
      {rows.map((row) => (
        <li key={row.label} className="check-row">
          <div>
            <p className="check-label">{row.label}</p>
            <p className="check-note">{row.note}</p>
          </div>
          <Badge tone={row.tone}>{row.value}</Badge>
        </li>
      ))}
    </ul>
  )
}
