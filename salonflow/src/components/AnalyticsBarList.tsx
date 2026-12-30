import { BarChart3 } from 'lucide-react'
import { EmptyState } from './EmptyState'
import type { ReportBarItem } from '../data/reports'
import './AnalyticsBarList.css'

type AnalyticsBarListProps = {
  title: string
  description: string
  items: ReportBarItem[]
  emptyTitle: string
  emptyDescription: string
  ariaLabel: string
}

export function AnalyticsBarList({
  title,
  description,
  items,
  emptyTitle,
  emptyDescription,
  ariaLabel,
}: AnalyticsBarListProps) {
  const maximum = Math.max(0, ...items.map((item) => item.value))

  return (
    <section className="panel analytics-list-panel" aria-label={ariaLabel}>
      <header className="analytics-list-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      {items.length > 0 ? (
        <ol className="analytics-list">
          {items.map((item) => {
            const width = maximum > 0 ? (item.value / maximum) * 100 : 0
            return (
              <li key={item.key}>
                <div className="analytics-list-row">
                  <div className="analytics-list-copy">
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </div>
                  <strong className="analytics-list-value">{item.valueLabel}</strong>
                </div>
                <span className="analytics-bar-track" aria-hidden="true">
                  <span className="analytics-bar-fill" style={{ width: `${width}%` }} />
                </span>
              </li>
            )
          })}
        </ol>
      ) : (
        <div className="analytics-list-empty">
          <EmptyState icon={BarChart3} title={emptyTitle} description={emptyDescription} />
        </div>
      )}
    </section>
  )
}
