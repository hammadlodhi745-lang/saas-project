import {
  CalendarCheck2,
  CircleDollarSign,
  CircleX,
  Receipt,
  UserRoundPlus,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import './ReportMetricCard.css'

type ReportMetricCardProps = {
  label: string
  value: string
  detail: string
  icon: 'revenue' | 'completed' | 'cancelled' | 'customers' | 'average'
}

const icons: Record<ReportMetricCardProps['icon'], LucideIcon> = {
  revenue: CircleDollarSign,
  completed: CalendarCheck2,
  cancelled: CircleX,
  customers: UserRoundPlus,
  average: Receipt,
}

export function ReportMetricCard({ label, value, detail, icon }: ReportMetricCardProps) {
  const Icon = icons[icon]
  return (
    <article className="report-metric-card">
      <div className="report-metric-top">
        <span>{label}</span>
        <span className={`report-metric-icon report-metric-icon-${icon}`}><Icon size={17} strokeWidth={1.8} /></span>
      </div>
      <strong className="report-metric-value">{value}</strong>
      <span className="report-metric-detail">{detail}</span>
    </article>
  )
}
