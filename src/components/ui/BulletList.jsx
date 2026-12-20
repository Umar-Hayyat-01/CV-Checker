import './BulletList.css'

export default function BulletList({ items, empty = 'Nothing to show' }) {
  if (!items.length) return <p className="bullets-empty">{empty}</p>
  return (
    <ul className="bullets">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}
