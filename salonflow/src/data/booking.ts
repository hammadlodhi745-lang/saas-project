import { getDateKey } from './dashboard'
import type { Appointment, SalonService } from './dashboard'
import type { Customer, CustomerDraft } from './customers'
import {
  getBookableStaffForService,
  getWorkingDay,
  isStaffAvailableAt,
  type StaffMember,
} from './team'

export type AppointmentBookingDraft = {
  customerId: string | null
  newCustomer: CustomerDraft | null
  serviceId: string
  staffId: string
  date: string
  time: string
  price: number
  notes: string
}

function dateFromKey(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const parsed = new Date(`${date}T12:00:00`)
  return getDateKey(parsed) === date ? parsed : null
}

function timeToMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

function overlapsExistingAppointment(
  date: string,
  time: string,
  durationMinutes: number,
  staffId: string,
  customerId: string | null,
  appointments: readonly Appointment[],
): boolean {
  const start = timeToMinutes(time)
  if (start === null) return true
  const end = start + durationMinutes

  return appointments.some((appointment) => {
    if (appointment.date !== date || appointment.status === 'Cancelled') return false

    const sameStaff = appointment.staffId === staffId
    const sameCustomer = customerId !== null && appointment.customerId === customerId
    if (!sameStaff && !sameCustomer) return false

    const existingStart = timeToMinutes(appointment.time)
    if (existingStart === null) return true
    const existingDuration = appointment.serviceDurationMinutesSnapshot
    if (existingDuration === null || existingDuration === undefined || existingDuration <= 0) {
      return end > existingStart
    }
    return start < existingStart + existingDuration && end > existingStart
  })
}

export function getAvailableBookingTimes(
  date: string,
  service: SalonService,
  staff: StaffMember,
  appointments: readonly Appointment[],
  customerId: string | null,
  now: Date = new Date(),
): string[] {
  const selectedDate = dateFromKey(date)
  if (!selectedDate || date < getDateKey(now) || service.status !== 'Active' || staff.status !== 'Active') {
    return []
  }

  const day = getWorkingDay(selectedDate)
  const shift = staff.workSchedule.find((entry) => entry.day === day)
  if (!shift) return []

  const shiftStart = timeToMinutes(shift.startTime)
  const shiftEnd = timeToMinutes(shift.endTime)
  if (shiftStart === null || shiftEnd === null) return []
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const isToday = date === getDateKey(now)
  const slots: string[] = []

  for (let start = shiftStart; start + service.durationMinutes <= shiftEnd; start += 15) {
    const time = `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`
    if (
      (isToday && start <= currentMinutes)
      || !isStaffAvailableAt(staff, day, time, service.durationMinutes)
      || overlapsExistingAppointment(date, time, service.durationMinutes, staff.id, customerId, appointments)
    ) {
      continue
    }
    slots.push(time)
  }
  return slots
}

export function validateAppointmentBooking(
  draft: AppointmentBookingDraft,
  appointments: readonly Appointment[],
  customers: readonly Customer[],
  services: readonly SalonService[],
  staffMembers: readonly StaffMember[],
  now: Date = new Date(),
): string | null {
  const service = services.find((item) => item.id === draft.serviceId)
  if (!service || service.status !== 'Active') return 'Choose an active service.'

  const staff = getBookableStaffForService(staffMembers, service.id, services)
    .find((item) => item.id === draft.staffId)
  if (!staff) return 'Choose an active team member assigned to this service.'

  if (draft.customerId !== null) {
    if (!customers.some((customer) => customer.id === draft.customerId)) {
      return 'Choose an existing customer or add a new one.'
    }
    if (draft.newCustomer !== null) return 'Choose either an existing customer or new customer details.'
  } else {
    const customer = draft.newCustomer
    if (!customer || !customer.name.trim()) return 'Enter the new customer’s name.'
    const email = customer.email.trim().toLocaleLowerCase()
    const phone = customer.phone.trim()
    const phoneDigits = phone.replace(/\D/g, '')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid customer email address.'
    if (!/^[+0-9(). -]+$/.test(phone) || phoneDigits.length < 7) return 'Enter a valid customer phone number.'
    if (customers.some((existing) => existing.email.toLocaleLowerCase() === email)) {
      return 'A customer with this email already exists. Select them from the customer list.'
    }
  }

  const selectedDate = dateFromKey(draft.date)
  if (!selectedDate || draft.date < getDateKey(now)) return 'Choose a valid date today or later.'
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) return 'Choose an available appointment time.'
  const priceInCents = Math.round(draft.price * 100)
  if (!Number.isSafeInteger(priceInCents) || priceInCents <= 0) {
    return 'Enter a booking price of at least $0.01.'
  }
  if (draft.notes.length > 500) return 'Notes must be 500 characters or fewer.'

  const availableTimes = getAvailableBookingTimes(
    draft.date,
    service,
    staff,
    appointments,
    draft.customerId,
    now,
  )
  if (!availableTimes.includes(draft.time)) {
    return 'That time is no longer available. Choose another available time.'
  }

  return null
}
