import { NavLink } from 'react-router-dom'
import { BriefcaseIcon, CheckCircleIcon, ClockIcon, CloseIcon, GridIcon, HomeIcon, LayersIcon, MoonIcon, ReportIcon, SettingsIcon, ShieldIcon, SunIcon, UploadIcon } from '@/public/icons'
import { Button } from '@/components/ui'
import { useTheme } from '@/context/ThemeContext'
import './Sidebar.css'

const LINKS = [
  { to: '/app/dashboard', label: 'Dashboard', icon: GridIcon },
  { to: '/app/upload', label: 'Upload CV', icon: UploadIcon },
  { to: '/app/analysis', label: 'CV Analysis', icon: ReportIcon },
  { to: '/app/ats', label: 'ATS Checker', icon: ShieldIcon },
  { to: '/app/job-match', label: 'Job Matcher', icon: BriefcaseIcon },
  { to: '/app/skills', label: 'Skill Analysis', icon: LayersIcon },
  { to: '/app/decision', label: 'Final Decision', icon: CheckCircleIcon },
  { to: '/app/history', label: 'History', icon: ClockIcon },
  { to: '/app/settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar({ open, onClose }) {
  const { theme, toggleTheme } = useTheme()
  return (
    <aside className={`sidebar${open ? ' is-open' : ''}`}>
      <div className="sidebar-top">
        <span className="sidebar-brand">CV Checker</span>
        <Button variant="ghost" icon={CloseIcon} onClick={onClose} aria-label="Close menu" />
      </div>
      <nav className="sidebar-nav">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onClose} className="sidebar-link">
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <NavLink to="/" className="sidebar-link"><HomeIcon size={18} />Home</NavLink>
        <Button variant="ghost" icon={theme === 'light' ? MoonIcon : SunIcon} onClick={toggleTheme}>
          {theme === 'light' ? 'Dark theme' : 'Light theme'}
        </Button>
      </div>
    </aside>
  )
}
