import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { MenuIcon } from '@/public/icons'
import { Button } from '@/components/ui'
import Sidebar from './Sidebar'
import './AppLayout.css'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="app-layout">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      {menuOpen && <div className="app-overlay" onClick={() => setMenuOpen(false)} />}
      <div className="app-main">
        <div className="app-topbar">
          <Button variant="ghost" icon={MenuIcon} onClick={() => setMenuOpen(true)} aria-label="Open menu" />
          <span>CV Checker</span>
        </div>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
