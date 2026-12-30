import { formatFullDate, getDateKey, todayDate } from './dashboard'
import type { AvatarTone } from './dashboard'

export type CustomerActivity = 'Active' | 'Inactive' | 'New'
export type CustomerStatusOverride = Exclude<CustomerActivity, 'New'>

export type CustomerHistoryEntry = {
  id: string
  date: string
  service: string
  staff: string
  amount: number
  status: 'Completed' | 'Cancelled'
}

export type Customer = {
  id: string
  name: string
  email: string
  phone: string
  color: AvatarTone
  joinedAt: string
  history: CustomerHistoryEntry[]
  statusOverride?: CustomerStatusOverride
}

export type CustomerDraft = Pick<Customer, 'name' | 'email' | 'phone'>

function dateOffset(days: number): string {
  const [year, month, day] = todayDate.split('-').map(Number)
  return getDateKey(new Date(year, month - 1, day + days))
}

const activeCutoffDate = dateOffset(-90)

export const customers: Customer[] = [
  {
    id: 'customer-emma-mitchell',
    name: 'Emma Mitchell',
    email: 'emma.mitchell@example.com',
    phone: '+1 (212) 555-0142',
    color: 'lilac',
    joinedAt: dateOffset(-230),
    history: [
      { id: 'visit-emma-1', date: dateOffset(-18), service: 'Gloss & blowout', staff: 'Jade Lewis', amount: 110, status: 'Completed' },
      { id: 'visit-emma-2', date: dateOffset(-55), service: 'Balayage & toner', staff: 'Ava Morgan', amount: 185, status: 'Completed' },
      { id: 'visit-emma-3', date: dateOffset(-112), service: 'Cut & style', staff: 'Mia Patel', amount: 95, status: 'Completed' },
    ],
  },
  {
    id: 'customer-sophie-chen',
    name: 'Sophie Chen',
    email: 'sophie.chen@example.com',
    phone: '+1 (212) 555-0187',
    color: 'rose',
    joinedAt: dateOffset(-175),
    history: [
      { id: 'visit-sophie-1', date: dateOffset(-12), service: 'Signature blowout', staff: 'Jade Lewis', amount: 65, status: 'Completed' },
      { id: 'visit-sophie-2', date: dateOffset(-39), service: 'Cut & style', staff: 'Mia Patel', amount: 95, status: 'Completed' },
    ],
  },
  {
    id: 'customer-olivia-reed',
    name: 'Olivia Reed',
    email: 'olivia.reed@example.com',
    phone: '+1 (212) 555-0163',
    color: 'sage',
    joinedAt: dateOffset(-360),
    history: [
      { id: 'visit-olivia-1', date: dateOffset(-126), service: 'Cut & style', staff: 'Mia Patel', amount: 95, status: 'Completed' },
      { id: 'visit-olivia-2', date: dateOffset(-184), service: 'Gloss & blowout', staff: 'Jade Lewis', amount: 110, status: 'Completed' },
      { id: 'visit-olivia-3', date: dateOffset(-245), service: 'Balayage & toner', staff: 'Ava Morgan', amount: 185, status: 'Completed' },
    ],
  },
  {
    id: 'customer-nina-brooks',
    name: 'Nina Brooks',
    email: 'nina.brooks@example.com',
    phone: '+1 (212) 555-0129',
    color: 'sand',
    joinedAt: dateOffset(-80),
    history: [
      { id: 'visit-nina-1', date: dateOffset(-22), service: 'Gel manicure', staff: 'Sofia Kim', amount: 58, status: 'Completed' },
      { id: 'visit-nina-2', date: dateOffset(-50), service: 'Gel manicure', staff: 'Sofia Kim', amount: 58, status: 'Completed' },
    ],
  },
  {
    id: 'customer-grace-liu',
    name: 'Grace Liu',
    email: 'grace.liu@example.com',
    phone: '+1 (212) 555-0176',
    color: 'lilac',
    joinedAt: dateOffset(-410),
    history: [
      { id: 'visit-grace-1', date: dateOffset(-142), service: 'Signature blowout', staff: 'Jade Lewis', amount: 65, status: 'Completed' },
      { id: 'visit-grace-2', date: dateOffset(-220), service: 'Cut & style', staff: 'Mia Patel', amount: 95, status: 'Completed' },
    ],
  },
  {
    id: 'customer-talia-bennett',
    name: 'Talia Bennett',
    email: 'talia.bennett@example.com',
    phone: '+1 (212) 555-0191',
    color: 'rose',
    joinedAt: dateOffset(-3),
    history: [],
  },
]

export function getAutomaticCustomerActivity(customer: Customer): CustomerActivity {
  const completedVisits = customer.history.filter((visit) => visit.status === 'Completed')
  if (completedVisits.length === 0) return 'New'
  const mostRecentVisit = completedVisits.reduce((latest, visit) => (
    visit.date > latest ? visit.date : latest
  ), completedVisits[0].date)
  return mostRecentVisit >= activeCutoffDate ? 'Active' : 'Inactive'
}

export function getCustomerActivity(customer: Customer): CustomerActivity {
  const automaticActivity = getAutomaticCustomerActivity(customer)
  return automaticActivity === 'New' ? 'New' : customer.statusOverride ?? automaticActivity
}

export function getCustomerStatusSource(customer: Customer): 'Automatic' | 'Manual override' {
  return customer.statusOverride && getAutomaticCustomerActivity(customer) !== 'New'
    ? 'Manual override'
    : 'Automatic'
}

export function getCustomerMetrics(customer: Customer) {
  const completedVisits = customer.history.filter((visit) => visit.status === 'Completed')
  const lastVisit = completedVisits.reduce<string | null>((latest, visit) => (
    latest === null || visit.date > latest ? visit.date : latest
  ), null)

  return {
    totalVisits: completedVisits.length,
    totalSpend: completedVisits.reduce(
      (totalCents, visit) => totalCents + Math.round(visit.amount * 100),
      0,
    ) / 100,
    lastVisit: lastVisit ? formatFullDate(lastVisit) : 'No visits yet',
  }
}
