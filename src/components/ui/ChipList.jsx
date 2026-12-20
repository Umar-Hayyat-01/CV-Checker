import './ChipList.css'

export default function ChipList({ items, empty = 'None', muted = false }) {
  if (!items.length) return <p className="chip-empty">{empty}</p>
  return (
    <ul className="chips">
      {items.map((item) => <li key={item} className={`chip${muted ? ' chip-muted' : ''}`}>{item}</li>)}
    </ul>
  )
}
