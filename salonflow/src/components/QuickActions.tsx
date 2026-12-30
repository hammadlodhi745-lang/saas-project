import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import './QuickActions.css'

export function QuickActions() {
  return (
    <div className="quick-actions" aria-label="Quick actions">
      <Link className="quick-action-secondary" to="/customers">View customers <ArrowUpRight size={14} /></Link>
      <Link className="quick-action-primary" to="/appointments">View schedule <ArrowUpRight size={14} /></Link>
    </div>
  )
}
