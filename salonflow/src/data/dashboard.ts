import { ArrowDownLeft, ArrowUpRight, Star } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type SalonProfile = {
  salonName: string
  location: string
  ownerName: string
}

export type AvatarTone = 'lilac' | 'rose' | 'sage' | 'sand'

export type Appointment = {
  id: string
  customerId: string | null
  date: string
  time: string
  client: string
  phone: string
  email: string
  service: string
  servicePriceSnapshot: number | null
  staff: string
  status: AppointmentStatus
  amount: number | null
  color: AvatarTone
}

export type AppointmentStatus = 'Confirmed' | 'In progress' | 'Checked in' | 'Cancelled' | 'Completed'

export const appointmentStatuses: AppointmentStatus[] = [
  'Confirmed',
  'In progress',
  'Checked in',
  'Cancelled',
  'Completed',
]

export function getDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const todayDate = getDateKey(new Date())

function getDateOffset(days: number): string {
  const [year, month, day] = todayDate.split('-').map(Number)
  const date = new Date(year, month - 1, day + days)
  return getDateKey(date)
}

export function formatAppointmentDate(date: string, includeWeekday = false): string {
  return new Intl.DateTimeFormat('en-US', {
    ...(includeWeekday ? { weekday: 'short' as const } : {}),
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

export function formatFullDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .format(new Date(`${date}T12:00:00`))
}

export function formatAppointmentTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export const staffOverview = {
  total: 8,
  onShift: 7,
  nextShift: '12:00 PM',
  visibleOnShift: [
    { name: 'Ava Morgan', color: 'lilac' },
    { name: 'Jade Lewis', color: 'coral' },
    { name: 'Sofia Kim', color: 'sage' },
  ],
} as const

export const salonProfile: SalonProfile = {
  salonName: 'The Soho Studio',
  location: 'Soho, New York',
  ownerName: 'Olivia Foster',
}

export const serviceCategories = ['Hair', 'Color', 'Styling', 'Nails', 'Other'] as const
export type ServiceCategory = (typeof serviceCategories)[number]
export type ServiceStatus = 'Active' | 'Inactive'

export type SalonService = {
  id: string
  name: string
  description: string
  category: ServiceCategory
  price: number
  durationMinutes: number
  status: ServiceStatus
}

export type SalonServiceDraft = Omit<SalonService, 'id'>

export const services: SalonService[] = [
  { id: 'service-balayage-toner', name: 'Balayage & toner', description: 'Dimensional balayage finished with a customized toner.', category: 'Color', durationMinutes: 150, price: 185, status: 'Active' },
  { id: 'service-signature-blowout', name: 'Signature blowout', description: 'Shampoo, blow-dry, and a polished finish.', category: 'Styling', durationMinutes: 45, price: 65, status: 'Active' },
  { id: 'service-cut-style', name: 'Cut & style', description: 'Precision haircut followed by a styled finish.', category: 'Hair', durationMinutes: 60, price: 95, status: 'Active' },
  { id: 'service-gel-manicure', name: 'Gel manicure', description: 'Nail shaping and a long-wear gel polish finish.', category: 'Nails', durationMinutes: 60, price: 58, status: 'Active' },
  { id: 'service-gloss-blowout', name: 'Gloss & blowout', description: 'A gloss treatment finished with a salon blowout.', category: 'Color', durationMinutes: 75, price: 110, status: 'Active' },
]

export function getActiveServices(serviceRecords: readonly SalonService[]): SalonService[] {
  return serviceRecords.filter((service) => service.status === 'Active')
}

export function formatDurationMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (hours === 0) return `${minutes} min`
  if (remainingMinutes === 0) return `${hours} hr${hours === 1 ? '' : 's'}`
  return `${hours} hr${hours === 1 ? '' : 's'} ${remainingMinutes} min`
}

function getServicePriceSnapshot(serviceName: string): number | null {
  return services.find((service) => service.name === serviceName)?.price ?? null
}

export const appointments: Appointment[] = [
  { id: 'apt-101', customerId: 'customer-emma-mitchell', date: getDateOffset(0), time: '13:30', client: 'Emma Mitchell', phone: '+1 (212) 555-0142', email: 'emma.mitchell@example.com', service: 'Balayage & toner', servicePriceSnapshot: getServicePriceSnapshot('Balayage & toner'), staff: 'Ava Morgan', status: 'Confirmed', amount: null, color: 'lilac' },
  { id: 'apt-102', customerId: 'customer-sophie-chen', date: getDateOffset(0), time: '14:00', client: 'Sophie Chen', phone: '+1 (212) 555-0187', email: 'sophie.chen@example.com', service: 'Signature blowout', servicePriceSnapshot: getServicePriceSnapshot('Signature blowout'), staff: 'Jade Lewis', status: 'Confirmed', amount: null, color: 'rose' },
  { id: 'apt-103', customerId: 'customer-olivia-reed', date: getDateOffset(0), time: '14:45', client: 'Olivia Reed', phone: '+1 (212) 555-0163', email: 'olivia.reed@example.com', service: 'Cut & style', servicePriceSnapshot: getServicePriceSnapshot('Cut & style'), staff: 'Mia Patel', status: 'In progress', amount: null, color: 'sage' },
  { id: 'apt-104', customerId: 'customer-nina-brooks', date: getDateOffset(0), time: '15:30', client: 'Nina Brooks', phone: '+1 (212) 555-0129', email: 'nina.brooks@example.com', service: 'Gel manicure', servicePriceSnapshot: getServicePriceSnapshot('Gel manicure'), staff: 'Sofia Kim', status: 'Checked in', amount: null, color: 'sand' },
  { id: 'apt-105', customerId: 'customer-emma-mitchell', date: getDateOffset(1), time: '10:00', client: 'Emma Mitchell', phone: '+1 (212) 555-0142', email: 'emma.mitchell@example.com', service: 'Root touch-up', servicePriceSnapshot: null, staff: 'Ava Morgan', status: 'Confirmed', amount: null, color: 'lilac' },
  { id: 'apt-106', customerId: 'customer-sophie-chen', date: getDateOffset(2), time: '11:30', client: 'Sophie Chen', phone: '+1 (212) 555-0187', email: 'sophie.chen@example.com', service: 'Gloss & blowout', servicePriceSnapshot: getServicePriceSnapshot('Gloss & blowout'), staff: 'Jade Lewis', status: 'Confirmed', amount: null, color: 'rose' },
]

export const activities: {
  title: string
  detail: string
  time: string
  avatarTone: AvatarTone
  icon: LucideIcon
  tone: 'incoming' | 'outgoing' | 'review'
}[] = [
  { title: 'Sophie Chen', detail: 'booked a blowout', time: '9:42 AM', avatarTone: 'rose', icon: ArrowDownLeft, tone: 'incoming' },
  { title: 'Ava Morgan', detail: 'completed an appointment', time: '9:18 AM', avatarTone: 'lilac', icon: ArrowUpRight, tone: 'outgoing' },
  { title: 'Nina Brooks', detail: 'left a 5-star review', time: '8:56 AM', avatarTone: 'sand', icon: Star, tone: 'review' },
]

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export function getTodayLabel(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date()).toLocaleUpperCase('en-US')
}
