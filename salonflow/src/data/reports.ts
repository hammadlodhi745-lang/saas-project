import { formatAppointmentDate, getDateKey } from './dashboard'
import type { Appointment, SalonService } from './dashboard'
import type { Customer, CustomerHistoryEntry } from './customers'
import type { StaffMember } from './team'

export type ReportGranularity = 'daily' | 'weekly' | 'monthly'

export type ReportDateRange = {
  from: string
  to: string
}

type CompletedVisit = {
  id: string
  date: string
  amount: number | null
  customerId: string | null
  customerName: string
  customerEmail: string | null
  service: string
  staffId: string | null
  staff: string
}

export type RevenueBucket = {
  key: string
  label: string
  revenue: number
  completedAppointments: number
}

export type ReportBarItem = {
  key: string
  label: string
  value: number
  count: number
  valueLabel: string
  detail: string
}

export type ReportsData = {
  revenue: number
  completedAppointments: number
  cancelledAppointments: number
  pendingAppointments: number
  newCustomers: number
  averageAppointmentValue: number | null
  missingRevenueCount: number
  revenueTrend: RevenueBucket[]
  popularServices: ReportBarItem[]
  serviceRevenue: ReportBarItem[]
  staffPerformance: ReportBarItem[]
  topCustomers: ReportBarItem[]
  customerSegments: { new: number; returning: number }
}

function dateFromKey(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const parsed = new Date(`${date}T12:00:00`)
  return getDateKey(parsed) === date ? parsed : null
}

function isInRange(date: string, range: ReportDateRange): boolean {
  return dateFromKey(date) !== null && date >= range.from && date <= range.to
}

function toCents(amount: number | null): number | null {
  if (amount === null || !Number.isFinite(amount) || amount < 0) return null
  const cents = Math.round(amount * 100)
  return Number.isSafeInteger(cents) ? cents : null
}

function createCompletedVisits(
  appointments: readonly Appointment[],
  customers: readonly Customer[],
): CompletedVisit[] {
  const customerById = new Map(customers.map((customer) => [customer.id, customer]))
  const visits: CompletedVisit[] = []
  const seenIds = new Set<string>()

  appointments.forEach((appointment) => {
    if (appointment.status !== 'Completed') return
    const id = `appointment-${appointment.id}`
    seenIds.add(id)
    const customer = appointment.customerId
      ? customerById.get(appointment.customerId)
      : undefined
    visits.push({
      id,
      date: appointment.date,
      amount: appointment.amount ?? appointment.servicePriceSnapshot,
      customerId: appointment.customerId,
      customerName: customer?.name ?? appointment.client,
      customerEmail: customer?.email ?? appointment.email,
      service: appointment.service,
      staffId: appointment.staffId,
      staff: appointment.staff,
    })
  })

  customers.forEach((customer) => {
    customer.history.forEach((visit: CustomerHistoryEntry) => {
      if (visit.status !== 'Completed' || seenIds.has(visit.id)) return
      seenIds.add(visit.id)
      visits.push({
        id: visit.id,
        date: visit.date,
        amount: visit.amount,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        service: visit.service,
        staffId: null,
        staff: visit.staff,
      })
    })
  })

  return visits
}

function getBucketKey(date: string, granularity: ReportGranularity): string {
  if (granularity === 'daily') return date
  const parsed = dateFromKey(date)
  if (!parsed) return date

  if (granularity === 'monthly') {
    return `${date.slice(0, 7)}-01`
  }

  const daysSinceMonday = (parsed.getDay() + 6) % 7
  parsed.setDate(parsed.getDate() - daysSinceMonday)
  return getDateKey(parsed)
}

function getBucketLabel(key: string, granularity: ReportGranularity): string {
  if (granularity === 'monthly') {
    const date = dateFromKey(key)
    return date
      ? new Intl.DateTimeFormat('en-US', { month: 'short', year: '2-digit' }).format(date)
      : key
  }
  const dateLabel = formatAppointmentDate(key)
  return granularity === 'weekly' ? `Week of ${dateLabel}` : dateLabel
}

function getTrendBuckets(
  range: ReportDateRange,
  granularity: ReportGranularity,
  visits: readonly CompletedVisit[],
): RevenueBucket[] {
  const startDate = dateFromKey(range.from)
  const endDate = dateFromKey(range.to)
  if (!startDate || !endDate || range.from > range.to) return []

  const start = new Date(startDate)
  const end = new Date(endDate)
  if (granularity === 'weekly') {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  } else if (granularity === 'monthly') {
    start.setDate(1)
  }

  const bucketMap = new Map<string, { revenueCents: number; count: number }>()
  visits.forEach((visit) => {
    if (!isInRange(visit.date, range)) return
    const key = getBucketKey(visit.date, granularity)
    const current = bucketMap.get(key) ?? { revenueCents: 0, count: 0 }
    current.count += 1
    const cents = toCents(visit.amount)
    if (cents !== null) {
      current.revenueCents += cents
    }
    bucketMap.set(key, current)
  })

  const buckets: RevenueBucket[] = []
  const cursor = new Date(start)
  while (cursor <= end) {
    const key = getDateKey(cursor)
    const groupKey = getBucketKey(key, granularity)
    const summary = bucketMap.get(groupKey) ?? { revenueCents: 0, count: 0 }
    buckets.push({
      key: groupKey,
      label: getBucketLabel(groupKey, granularity),
      revenue: summary.revenueCents / 100,
      completedAppointments: summary.count,
    })
    if (granularity === 'monthly') cursor.setMonth(cursor.getMonth() + 1)
    else if (granularity === 'weekly') cursor.setDate(cursor.getDate() + 7)
    else cursor.setDate(cursor.getDate() + 1)
  }
  return buckets
}

export function getDefaultReportRange(now: Date = new Date()): ReportDateRange {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const start = new Date(end)
  start.setDate(start.getDate() - 364)
  return { from: getDateKey(start), to: getDateKey(end) }
}

export function isValidReportRange(range: ReportDateRange, now: Date = new Date()): boolean {
  return dateFromKey(range.from) !== null
    && dateFromKey(range.to) !== null
    && range.from <= range.to
    && range.to <= getDateKey(now)
}

export function getReportsData(
  appointments: readonly Appointment[],
  customers: readonly Customer[],
  services: readonly SalonService[],
  staffMembers: readonly StaffMember[],
  range: ReportDateRange,
  granularity: ReportGranularity,
): ReportsData {
  const selectedRange = isValidReportRange(range)
    ? range
    : { from: '9999-12-31', to: '0000-01-01' }
  const allVisits = createCompletedVisits(appointments, customers)
  const completedVisits = allVisits.filter((visit) => isInRange(visit.date, selectedRange))
  const revenueVisits = completedVisits.filter((visit) => toCents(visit.amount) !== null)
  const totalCents = revenueVisits.reduce((sum, visit) => sum + (toCents(visit.amount) ?? 0), 0)
  const revenue = totalCents / 100

  const appointmentCounts = appointments
    .filter((appointment) => isInRange(appointment.date, selectedRange))
    .reduce((counts, appointment) => {
      if (appointment.status === 'Cancelled') counts.cancelled += 1
      else if (appointment.status !== 'Completed') counts.pending += 1
      return counts
    }, { cancelled: 0, pending: 0 })

  const newCustomers = customers.filter((customer) => isInRange(customer.joinedAt, selectedRange)).length
  const newCustomerIds = new Set(
    customers.filter((customer) => isInRange(customer.joinedAt, selectedRange)).map((customer) => customer.id),
  )
  const returningCustomerIds = new Set<string>()
  completedVisits.forEach((visit) => {
    if (visit.customerId !== null && !newCustomerIds.has(visit.customerId)) {
      returningCustomerIds.add(visit.customerId)
    }
  })

  const serviceStats = new Map<string, { count: number; revenueCents: number }>()
  services.forEach((service) => serviceStats.set(service.name, { count: 0, revenueCents: 0 }))
  completedVisits.forEach((visit) => {
    const stats = serviceStats.get(visit.service) ?? { count: 0, revenueCents: 0 }
    stats.count += 1
    stats.revenueCents += toCents(visit.amount) ?? 0
    serviceStats.set(visit.service, stats)
  })

  const serviceEntries = [...serviceStats.entries()]
  const popularServices = serviceEntries
    .map(([label, stats]) => ({
      key: label,
      label,
      value: stats.count,
      count: stats.count,
      valueLabel: String(stats.count),
      detail: `${stats.count} completed ${stats.count === 1 ? 'appointment' : 'appointments'}`,
    }))
    .sort((first, second) => second.value - first.value || first.label.localeCompare(second.label))
  const serviceRevenue = serviceEntries
    .map(([label, stats]) => ({
      key: label,
      label,
      value: stats.revenueCents / 100,
      count: stats.count,
      valueLabel: `$${(stats.revenueCents / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
      detail: `${stats.count} completed ${stats.count === 1 ? 'appointment' : 'appointments'}`,
    }))
    .sort((first, second) => second.value - first.value || first.label.localeCompare(second.label))

  const staffById = new Map(staffMembers.map((staff) => [staff.id, staff]))
  const staffByName = new Map(staffMembers.map((staff) => [staff.name.toLocaleLowerCase(), staff]))
  const staffStats = new Map<string, { name: string; count: number; revenueCents: number }>()
  staffMembers.forEach((staff) => staffStats.set(staff.id, { name: staff.name, count: 0, revenueCents: 0 }))
  completedVisits.forEach((visit) => {
    const currentStaff = visit.staffId
      ? staffById.get(visit.staffId)
      : staffByName.get(visit.staff.toLocaleLowerCase())
    const key = visit.staffId ?? currentStaff?.id ?? `name:${visit.staff.toLocaleLowerCase()}`
    const stats = staffStats.get(key) ?? {
      name: currentStaff?.name ?? visit.staff,
      count: 0,
      revenueCents: 0,
    }
    stats.count += 1
    stats.revenueCents += toCents(visit.amount) ?? 0
    staffStats.set(key, stats)
  })
  const staffPerformance = [...staffStats.entries()]
    .map(([key, stats]) => ({
      key,
      label: stats.name,
      value: stats.revenueCents / 100,
      count: stats.count,
      valueLabel: `$${(stats.revenueCents / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
      detail: `${stats.count} completed ${stats.count === 1 ? 'appointment' : 'appointments'}`,
    }))
    .sort((first, second) => second.value - first.value || first.label.localeCompare(second.label))

  const customerById = new Map(customers.map((customer) => [customer.id, customer]))
  const customerStats = new Map<string, { name: string; visits: number; revenueCents: number }>()
  completedVisits.forEach((visit) => {
    const key = visit.customerId ?? visit.customerEmail?.toLocaleLowerCase() ?? `name:${visit.customerName.toLocaleLowerCase()}`
    const customer = visit.customerId ? customerById.get(visit.customerId) : undefined
    const stats = customerStats.get(key) ?? {
      name: customer?.name ?? visit.customerName,
      visits: 0,
      revenueCents: 0,
    }
    stats.visits += 1
    stats.revenueCents += toCents(visit.amount) ?? 0
    customerStats.set(key, stats)
  })
  const topCustomers = [...customerStats.entries()]
    .filter(([, stats]) => stats.revenueCents > 0)
    .map(([key, stats]) => ({
      key,
      label: stats.name,
      value: stats.revenueCents / 100,
      count: stats.visits,
      valueLabel: `$${(stats.revenueCents / 100).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`,
      detail: `${stats.visits} completed ${stats.visits === 1 ? 'visit' : 'visits'}`,
    }))
    .sort((first, second) => second.value - first.value || first.label.localeCompare(second.label))
    .slice(0, 5)

  return {
    revenue,
    completedAppointments: completedVisits.length,
    cancelledAppointments: appointmentCounts.cancelled,
    pendingAppointments: appointmentCounts.pending,
    newCustomers,
    averageAppointmentValue: revenueVisits.length > 0 ? revenue / revenueVisits.length : null,
    missingRevenueCount: completedVisits.length - revenueVisits.length,
    revenueTrend: getTrendBuckets(selectedRange, granularity, allVisits),
    popularServices,
    serviceRevenue,
    staffPerformance,
    topCustomers,
    customerSegments: {
      new: newCustomers,
      returning: returningCustomerIds.size,
    },
  }
}

function escapeCsv(value: string | number | null): string {
  if (value === null) return ''
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function buildReportsCsv(data: ReportsData, range: ReportDateRange): string {
  const rows: (string | number | null)[][] = [
    ['Section', 'Date / period', 'Status', 'Customer', 'Service', 'Staff', 'Appointments', 'Revenue (USD)'],
    ['Range', `${range.from} to ${range.to}`, null, null, null, null, null, null],
    ['Revenue trend', null, null, null, null, null, data.completedAppointments, data.revenue],
    ...data.revenueTrend.map((bucket) => [
      'Revenue trend', bucket.label, 'Completed', null, null, null, bucket.completedAppointments, bucket.revenue,
    ]),
    ...data.popularServices.map((service) => [
      'Service performance', null, null, null, service.label, null, service.value, null,
    ]),
    ...data.serviceRevenue.map((service) => [
      'Service revenue', null, null, null, service.label, null, null, service.value,
    ]),
    ...data.staffPerformance.map((staff) => [
      'Staff performance', null, null, null, null, staff.label, staff.count, staff.value,
    ]),
    ...data.topCustomers.map((customer) => [
      'Top customers', null, null, customer.label, null, null, customer.count, customer.value,
    ]),
    ['Appointment status', null, 'Completed', null, null, null, data.completedAppointments, null],
    ['Appointment status', null, 'Pending', null, null, null, data.pendingAppointments, null],
    ['Appointment status', null, 'Cancelled', null, null, null, data.cancelledAppointments, null],
    ['Customer mix', null, 'New', null, null, null, data.customerSegments.new, null],
    ['Customer mix', null, 'Returning', null, null, null, data.customerSegments.returning, null],
  ]
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n')
}
