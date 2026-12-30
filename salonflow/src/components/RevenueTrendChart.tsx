import { BarChart3 } from 'lucide-react'
import { formatAppointmentDate } from '../data/dashboard'
import { formatCurrency } from '../data/formatCurrency'
import type { ReportGranularity, RevenueBucket } from '../data/reports'
import { useSalonCurrency } from '../contexts/useSalonCurrency'
import { EmptyState } from './EmptyState'
import './RevenueTrendChart.css'

type RevenueTrendChartProps = {
  buckets: RevenueBucket[]
  granularity: ReportGranularity
}

function formatAxisCurrency(amount: number, currency: ReturnType<typeof useSalonCurrency>): string {
  return formatCurrency(amount, currency, amount >= 1000 ? 1 : 0, amount >= 1000 ? 'compact' : 'standard')
}

export function RevenueTrendChart({ buckets, granularity }: RevenueTrendChartProps) {
  const currency = useSalonCurrency()
  const maximum = Math.max(0, ...buckets.map((bucket) => bucket.revenue))
  const scaleMaximum = maximum > 0 ? maximum : 1
  const maxPoints = 48
  const sampledBuckets = buckets.length <= maxPoints
    ? buckets
    : Array.from({ length: maxPoints }, (_, index) => (
      buckets[Math.round(index * (buckets.length - 1) / (maxPoints - 1))]
    ))
  const points = sampledBuckets.map((bucket, index) => {
    const x = 50 + (index / Math.max(1, sampledBuckets.length - 1)) * 650
    const y = 188 - (bucket.revenue / scaleMaximum) * 150
    return { x, y }
  })
  const pointString = points.map((point) => `${point.x},${point.y}`).join(' ')
  const xLabels = buckets.length > 1
    ? Array.from({ length: Math.min(5, buckets.length) }, (_, index) => (
      buckets[Math.round(index * (buckets.length - 1) / (Math.min(5, buckets.length) - 1))]
    ))
    : buckets
  const hasRevenue = buckets.some((bucket) => bucket.revenue > 0)
  const granularityLabel = granularity === 'daily' ? 'daily' : granularity === 'weekly' ? 'weekly' : 'monthly'

  return (
    <section className="panel revenue-trend-panel" aria-labelledby="revenue-trend-title">
      <header className="revenue-trend-heading">
        <div>
          <p className="eyebrow">PERFORMANCE</p>
          <h2 id="revenue-trend-title">Revenue trend</h2>
        </div>
        <span className="revenue-trend-period">{granularityLabel} view</span>
      </header>
      {hasRevenue ? (
        <>
          <div
            className="report-chart"
            role="img"
            aria-label={`${granularityLabel} revenue trend. Total revenue in the selected range is ${formatAxisCurrency(buckets.reduce((sum, bucket) => sum + bucket.revenue, 0), currency)}.`}
          >
            <div className="report-chart-y-labels" aria-hidden="true">
              {[1, 0.75, 0.5, 0.25, 0].map((ratio) => (
                <span key={ratio}>{formatAxisCurrency(scaleMaximum * ratio, currency)}</span>
              ))}
            </div>
            <svg className="report-chart-svg" viewBox="0 0 730 205" preserveAspectRatio="none" aria-hidden="true">
              {[28, 68, 108, 148, 188].map((y) => (
                <line key={y} x1="48" x2="708" y1={y} y2={y} className="report-chart-gridline" />
              ))}
              <polygon points={`50,188 ${pointString} 700,188`} className="report-chart-area" />
              <polyline points={pointString} className="report-chart-line" />
              {points.length > 0 && (
                <circle
                  cx={points[points.length - 1].x}
                  cy={points[points.length - 1].y}
                  r="4"
                  className="report-chart-endpoint"
                />
              )}
            </svg>
            <div className="report-chart-x-labels" aria-hidden="true">
              {xLabels.map((bucket, index) => (
                <span key={`${bucket.key}-${index}`}>
                  {granularity === 'monthly'
                    ? bucket.label
                    : formatAppointmentDate(bucket.key)}
                </span>
              ))}
            </div>
          </div>
          <div className="report-chart-legend"><span /> Completed revenue</div>
        </>
      ) : (
        <div className="revenue-trend-empty">
          <EmptyState
            icon={BarChart3}
            title="No revenue in this range"
            description="Revenue appears after a visit is marked completed and has a recorded amount."
          />
        </div>
      )}
    </section>
  )
}
