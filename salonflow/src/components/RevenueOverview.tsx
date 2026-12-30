import { ChevronDown } from 'lucide-react'
import { useSalonCurrency } from '../contexts/useSalonCurrency'
import { formatCurrency } from '../data/formatCurrency'
import './RevenueOverview.css'

const chartValues = [42, 49, 43, 58, 54, 64, 59, 71, 63, 79, 74, 91]
const chartMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const chartPoints = chartValues.map((value, index) => `${30 + index * 47},${170 - value * 1.42}`).join(' ')

export function RevenueOverview() {
  const currency = useSalonCurrency()
  const formatAxisAmount = (amount: number) => formatCurrency(amount, currency, 1, 'compact')
  return (
    <section className="panel revenue-panel" id="revenue" aria-labelledby="revenue-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">PERFORMANCE</p>
          <h2 id="revenue-title">Revenue overview</h2>
        </div>
        <button className="period-select" type="button">This year <ChevronDown size={14} /></button>
      </div>
      <div className="revenue-summary">
        <strong>{formatCurrency(24680, currency)}</strong>
        <span className="revenue-comparison">↑ 12.8%</span>
        <span className="revenue-caption">vs. last year</span>
      </div>
      <div className="chart" role="img" aria-label="Revenue has grown steadily from January to December, reaching its highest point in December.">
        <div className="chart-y-labels" aria-hidden="true">
          <span>{formatAxisAmount(10000)}</span><span>{formatAxisAmount(7500)}</span><span>{formatAxisAmount(5000)}</span><span>{formatAxisAmount(2500)}</span><span>{formatAxisAmount(0)}</span>
        </div>
        <svg className="chart-plot" viewBox="0 0 560 185" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#8a75c7" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#8a75c7" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[28, 65, 102, 139, 176].map((y) => <line key={y} x1="24" x2="548" y1={y} y2={y} className="chart-gridline" />)}
          <polygon points={`30,176 ${chartPoints} 547,176`} fill="url(#revenue-fill)" />
          <polyline points={chartPoints} className="chart-line" />
          <circle cx="547" cy={170 - chartValues[11] * 1.42} r="4" className="chart-endpoint" />
        </svg>
        <div className="chart-x-labels" aria-hidden="true">
          {chartMonths.map((month) => <span key={month}>{month}</span>)}
        </div>
      </div>
      <div className="chart-legend"><span className="legend-dot" /> Revenue</div>
    </section>
  )
}
