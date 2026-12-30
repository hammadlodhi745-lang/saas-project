import { Download } from 'lucide-react'
import { useState } from 'react'
import { AnalyticsBarList } from '../components/AnalyticsBarList'
import { DashboardHeader } from '../components/DashboardHeader'
import { ReportMetricCard } from '../components/ReportMetricCard'
import { RevenueTrendChart } from '../components/RevenueTrendChart'
import { Sidebar } from '../components/Sidebar'
import { todayDate } from '../data/dashboard'
import type { Appointment, SalonProfile, SalonService } from '../data/dashboard'
import type { Customer } from '../data/customers'
import { formatCurrency } from '../data/formatCurrency'
import {
  buildReportsCsv,
  getDefaultReportRange,
  getReportsData,
  isValidReportRange,
} from '../data/reports'
import type { ReportDateRange, ReportGranularity } from '../data/reports'
import type { StaffMember } from '../data/team'
import { useSalonCurrency } from '../contexts/useSalonCurrency'
import './ReportsPage.css'

type ReportsPageProps = {
  profile: SalonProfile
  appointments: Appointment[]
  customers: Customer[]
  services: SalonService[]
  staffMembers: StaffMember[]
}

export function ReportsPage({ profile, appointments, customers, services, staffMembers }: ReportsPageProps) {
  const currency = useSalonCurrency()
  const [range, setRange] = useState<ReportDateRange>(() => getDefaultReportRange())
  const [granularity, setGranularity] = useState<ReportGranularity>('monthly')
  const rangeIsValid = isValidReportRange(range)
  const data = getReportsData(appointments, customers, services, staffMembers, range, granularity, currency)
  const activeAppointmentsCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length
  const appointmentTotal = data.completedAppointments + data.pendingAppointments + data.cancelledAppointments
  const statusItems = appointmentTotal > 0
    ? [
      {
        key: 'completed',
        label: 'Completed',
        value: data.completedAppointments,
        count: data.completedAppointments,
        valueLabel: String(data.completedAppointments),
        detail: `${Math.round(data.completedAppointments / appointmentTotal * 100)}% of records in range`,
      },
      {
        key: 'pending',
        label: 'Pending',
        value: data.pendingAppointments,
        count: data.pendingAppointments,
        valueLabel: String(data.pendingAppointments),
        detail: `${Math.round(data.pendingAppointments / appointmentTotal * 100)}% of records in range`,
      },
      {
        key: 'cancelled',
        label: 'Cancelled',
        value: data.cancelledAppointments,
        count: data.cancelledAppointments,
        valueLabel: String(data.cancelledAppointments),
        detail: `${Math.round(data.cancelledAppointments / appointmentTotal * 100)}% of records in range`,
      },
    ]
    : []
  const customerMixItems = [
    {
      key: 'new',
      label: 'New customers',
      value: data.customerSegments.new,
      count: data.customerSegments.new,
      valueLabel: String(data.customerSegments.new),
      detail: 'Joined during this date range',
    },
    {
      key: 'returning',
      label: 'Returning customers',
      value: data.customerSegments.returning,
      count: data.customerSegments.returning,
      valueLabel: String(data.customerSegments.returning),
      detail: 'Existing customers with a completed visit in range',
    },
  ]

  const updateRange = (field: keyof ReportDateRange, value: string) => {
    setRange((currentRange) => ({ ...currentRange, [field]: value }))
  }

  const exportCsv = () => {
    if (!rangeIsValid) return
    const csv = buildReportsCsv(data, range, currency)
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `salonflow-report-${range.from}-to-${range.to}.csv`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  const rangeError = !range.from || !range.to
    ? 'Choose both dates to view analytics.'
    : range.from > range.to
      ? 'The start date must be on or before the end date.'
      : range.to > todayDate
        ? 'Reports can include dates up to today.'
        : ''

  return (
    <div className="app-shell">
      <Sidebar profile={profile} appointmentCount={activeAppointmentsCount} />
      <main className="main-content">
        <DashboardHeader profile={profile} pageTitle="Reports" />
        <div className="dashboard-content reports-page-content">
          <section className="reports-page-heading" aria-labelledby="reports-page-title">
            <div>
              <p className="eyebrow">BUSINESS INSIGHTS</p>
              <h1 id="reports-page-title">Reports &amp; analytics</h1>
              <p className="welcome-copy">Understand revenue, services, customers, and team performance.</p>
            </div>
            <button
              className="quick-action-primary report-export-button"
              type="button"
              onClick={exportCsv}
              disabled={!rangeIsValid}
            >
              <Download size={15} /> Export CSV
            </button>
          </section>

          <section className="panel reports-filters" aria-label="Report filters">
            <label className="report-filter-field">
              <span>From</span>
              <input
                aria-label="Report start date"
                type="date"
                value={range.from}
                max={range.to || todayDate}
                onChange={(event) => updateRange('from', event.target.value)}
              />
            </label>
            <label className="report-filter-field">
              <span>To</span>
              <input
                aria-label="Report end date"
                type="date"
                value={range.to}
                min={range.from}
                max={todayDate}
                onChange={(event) => updateRange('to', event.target.value)}
              />
            </label>
            <label className="report-filter-field report-period-field">
              <span>Revenue view</span>
              <select
                aria-label="Revenue grouping"
                value={granularity}
                onChange={(event) => setGranularity(event.target.value as ReportGranularity)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <span className="report-filter-note">All metrics use the selected date range.</span>
          </section>
          {rangeError && <p className="reports-validation-error" role="alert">{rangeError}</p>}

          <section className="report-metrics-grid" aria-label="Overview metrics">
            <ReportMetricCard
              label="Total revenue"
              value={formatCurrency(data.revenue, currency)}
              detail={`${data.completedAppointments} completed ${data.completedAppointments === 1 ? 'visit' : 'visits'} in range`}
              icon="revenue"
            />
            <ReportMetricCard
              label="Completed appointments"
              value={data.completedAppointments.toLocaleString('en-US')}
              detail={data.missingRevenueCount > 0
                ? `${data.missingRevenueCount} missing a recorded amount`
                : 'Completed visits in range'}
              icon="completed"
            />
            <ReportMetricCard
              label="Cancelled appointments"
              value={data.cancelledAppointments.toLocaleString('en-US')}
              detail="Cancelled records in range"
              icon="cancelled"
            />
            <ReportMetricCard
              label="New customers"
              value={data.newCustomers.toLocaleString('en-US')}
              detail="Customer profiles created in range"
              icon="customers"
            />
            <ReportMetricCard
              label="Average appointment value"
              value={data.averageAppointmentValue === null ? '—' : formatCurrency(data.averageAppointmentValue, currency, 2)}
              detail="Average of completed visits with a saved amount"
              icon="average"
            />
          </section>

          <section className="reports-primary-grid" aria-label="Revenue and appointment reports">
            <RevenueTrendChart buckets={rangeIsValid ? data.revenueTrend : []} granularity={granularity} />
            <AnalyticsBarList
              title="Appointment status"
              description="Completed visits and scheduled records in range."
              items={statusItems}
              emptyTitle="No appointment activity"
              emptyDescription="Appointments will appear here when records fall within this date range."
              ariaLabel="Appointment status breakdown"
            />
          </section>

          <section className="reports-section" aria-labelledby="service-analytics-title">
            <div className="reports-section-heading">
              <p className="eyebrow">SERVICE ANALYTICS</p>
              <h2 id="service-analytics-title">What customers book</h2>
            </div>
            <div className="reports-two-column-grid">
              <AnalyticsBarList
                title="Most popular services"
                description="Ranked by completed appointment count."
                items={data.popularServices.filter((service) => service.count > 0)}
                emptyTitle="No completed services"
                emptyDescription="Service popularity will appear after appointments are completed."
                ariaLabel="Most popular services"
              />
              <AnalyticsBarList
                title="Revenue by service"
                description="Based on saved amounts for completed visits."
                items={data.serviceRevenue.filter((service) => service.count > 0)}
                emptyTitle="No service revenue"
                emptyDescription="Completed service revenue will appear in this date range."
                ariaLabel="Revenue by service"
              />
            </div>
          </section>

          <section className="reports-section" aria-labelledby="staff-analytics-title">
            <div className="reports-section-heading">
              <p className="eyebrow">TEAM ANALYTICS</p>
              <h2 id="staff-analytics-title">Staff performance</h2>
            </div>
            <AnalyticsBarList
              title="Completed appointments by staff"
              description="Revenue and completed visit counts use each appointment’s saved amount."
              items={data.staffPerformance.filter((staff) => staff.count > 0)}
              emptyTitle="No completed staff appointments"
              emptyDescription="Staff performance will appear as appointments are completed."
              ariaLabel="Staff appointment and revenue performance"
            />
          </section>

          <section className="reports-section" aria-labelledby="customer-analytics-title">
            <div className="reports-section-heading">
              <p className="eyebrow">CUSTOMER ANALYTICS</p>
              <h2 id="customer-analytics-title">Customer relationships</h2>
            </div>
            <div className="reports-two-column-grid customer-analytics-grid">
              <AnalyticsBarList
                title="Top customers by spending"
                description="Completed visit spending within the selected date range."
                items={data.topCustomers}
                emptyTitle="No customer spending yet"
                emptyDescription="Spending rankings require completed visits with recorded amounts."
                ariaLabel="Top customers by spending"
              />
              <AnalyticsBarList
                title="New vs. returning customers"
                description="New uses profile creation date; returning counts existing customers with completed visits in range."
                items={customerMixItems.filter((item) => item.count > 0)}
                emptyTitle="No customer activity"
                emptyDescription="Customer profiles or completed visits will appear in this range."
                ariaLabel="New and returning customers"
              />
            </div>
          </section>

          <p className="reports-session-note">
            Sample appointments and customer visit histories feed these reports. Revenue uses amounts recorded at completion or saved appointment price snapshots; current catalog prices are not substituted. Changes stay in browser memory and reset on refresh.
          </p>
        </div>
      </main>
    </div>
  )
}
