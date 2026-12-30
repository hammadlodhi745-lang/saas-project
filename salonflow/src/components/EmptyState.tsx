import type { LucideIcon } from 'lucide-react'
import './EmptyState.css'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><Icon size={17} /></span>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  )
}
