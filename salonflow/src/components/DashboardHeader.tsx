import { Bell, Search } from 'lucide-react'
import type { SalonProfile } from '../data/dashboard'
import './DashboardHeader.css'

type DashboardHeaderProps = {
  profile: SalonProfile
  pageTitle?: string
}

export function DashboardHeader({ profile, pageTitle = 'Overview' }: DashboardHeaderProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-divider">/</span><strong>{pageTitle}</strong></div>
      <div className="topbar-actions">
        <button className="topbar-icon" type="button" aria-label="Search"><Search size={17} /></button>
        <button className="topbar-icon notification-button" type="button" aria-label="Notifications">
          <Bell size={17} /><span className="notification-dot" />
        </button>
        <span className="topbar-divider" />
        <span className="topbar-location">{profile.salonName}</span>
      </div>
    </header>
  )
}
