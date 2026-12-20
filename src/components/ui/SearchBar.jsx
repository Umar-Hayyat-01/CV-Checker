import { SearchIcon } from '@/public/icons'
import './SearchBar.css'

export default function SearchBar({ value, onChange, placeholder = 'Search' }) {
  return (
    <label className="search">
      <SearchIcon size={18} />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  )
}
