import {
  BarChart3,
  CalendarDays,
  CircleHelp,
  LayoutDashboard,
  Scissors,
  Settings2,
  UsersRound,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { getInitials } from '../data/dashboard'
import type { SalonProfile } from '../data/dashboard'
import './Sidebar.css'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard, href: '#overview' },
  { label: 'Appointments', icon: CalendarDays, href: '/appointments' },
  { label: 'Customers', icon: UsersRound, href: '/customers' },
  { label: 'Services', icon: Scissors, href: '/services' },
  { label: 'Reports', icon: BarChart3, href: '/reports' },
]

type SidebarProps = {
  profile: SalonProfile
  appointmentCount: number
}

export function Sidebar({ profile, appointmentCount }: SidebarProps) {
  const location = useLocation()
  const onManagementPage = location.pathname === '/team'
    || location.pathname === '/appointments'
    || location.pathname === '/customers'
    || location.pathname === '/services'
    || location.pathname === '/reports'
    || location.pathname === '/settings'
  const activeHref = onManagementPage ? location.pathname : location.hash || '#overview'
  const getDestination = (href: string) => (
    href.startsWith('#') && onManagementPage ? `/${href}` : href
  )

  return (
    <aside className="sidebar">
      <Link className="brand" to={getDestination('#overview')} aria-label="SalonFlow home">
        <span className="brand-mark"><Scissors size={18} strokeWidth={2.1} /></span>
        <span>salon<span className="brand-light">flow</span></span>
      </Link>

      <div className="location-switcher">
        <span className="location-initial" aria-hidden="true">
          {profile.logoDataUrl
            ? <img src={profile.logoDataUrl} alt="" />
            : getInitials(profile.salonName)}
        </span>
        <span className="location-label">
          <span>{profile.salonName}</span>
          <small>{profile.location}</small>
        </span>
      </div>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navigation.map(({ label, icon: Icon, href }) => (
          <Link
            className={`sidebar-link${activeHref === href ? ' is-active' : ''}`}
            to={getDestination(href)}
            key={label}
            aria-current={activeHref === href ? 'page' : undefined}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {label === 'Appointments' && <span className="nav-count">{appointmentCount}</span>}
          </Link>
        ))}
      </nav>

      <div className="sidebar-label sidebar-label-spaced">MANAGE</div>
      <nav className="sidebar-nav" aria-label="Management navigation">
        <Link className={`sidebar-link${activeHref === '/team' || activeHref === '#team' ? ' is-active' : ''}`} to={onManagementPage ? '/team' : '#team'} aria-current={activeHref === '/team' || activeHref === '#team' ? 'page' : undefined}><UsersRound size={18} strokeWidth={1.8} /><span>Team</span></Link>
        <Link className={`sidebar-link${activeHref === '/settings' ? ' is-active' : ''}`} to="/settings" aria-current={activeHref === '/settings' ? 'page' : undefined}><Settings2 size={18} strokeWidth={1.8} /><span>Settings</span></Link>
      </nav>

      <div className="sidebar-bottom">
        <Link className={`help-link${activeHref === '#help' ? ' is-active' : ''}`} to={getDestination('#help')} aria-current={activeHref === '#help' ? 'page' : undefined}><CircleHelp size={17} /> Help center</Link>
        <div className="sidebar-profile">
          <span className="profile-avatar" aria-hidden="true">{getInitials(profile.ownerName)}</span>
          <span className="profile-info"><strong>{profile.ownerName}</strong><small>Salon owner</small></span>
        </div>
      </div>
    </aside>
  )
}
