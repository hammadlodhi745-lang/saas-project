import { CalendarDays, CircleDollarSign, UsersRound, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './StatCard.css'

type StatCardProps = {
  label: string
  value: string
  detail: string
  comparison?: string
  icon: 'calendar' | 'users' | 'revenue' | 'staff'
  tone: 'violet' | 'peach' | 'green' | 'blue'
}

const statIcons: Record<StatCardProps['icon'], LucideIcon> = {
  calendar: CalendarDays,
  users: UsersRound,
  revenue: CircleDollarSign,
  staff: UserRound,
}

export function StatCard({ label, value, detail, comparison, icon, tone }: StatCardProps) {
  const Icon = statIcons[icon]

  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon stat-icon-${tone}`}><Icon size={17} strokeWidth={1.8} /></span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-detail">
        {comparison && <span className="stat-change">↑ {comparison}</span>}
        <span>{detail}</span>
      </div>
    </article>
  )
}
