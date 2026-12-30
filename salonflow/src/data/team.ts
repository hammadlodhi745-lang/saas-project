import { getActiveServices, getInitials } from './dashboard'
import type { AvatarTone, SalonService } from './dashboard'

export const workingDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type WorkingDay = (typeof workingDays)[number]
export type StaffStatus = 'Active' | 'Inactive'

export type StaffShift = {
  day: WorkingDay
  startTime: string
  endTime: string
  breakStart: string
  breakEnd: string
}

export type StaffMember = {
  id: string
  name: string
  email: string
  phone: string
  role: string
  specialization: string
  serviceIds: string[]
  workSchedule: StaffShift[]
  status: StaffStatus
  color: AvatarTone
}

export type StaffMemberDraft = Omit<StaffMember, 'id' | 'color'>

const mondayToFriday = workingDays.slice(0, 5)
const weekDaysAndSaturday = workingDays.slice(0, 6)

function createSchedule(
  days: readonly WorkingDay[],
  startTime: string,
  endTime: string,
  breakStart: string,
  breakEnd: string,
): StaffShift[] {
  return days.map((day) => ({ day, startTime, endTime, breakStart, breakEnd }))
}

export const sampleStaffMembers: StaffMember[] = [
  {
    id: 'staff-ava-morgan',
    name: 'Ava Morgan',
    email: 'ava.morgan@example.com',
    phone: '+1 (212) 555-0101',
    role: 'Senior stylist',
    specialization: 'Color & balayage',
    serviceIds: ['service-balayage-toner', 'service-cut-style', 'service-gloss-blowout'],
    workSchedule: createSchedule(weekDaysAndSaturday, '09:00', '17:00', '12:00', '12:45'),
    status: 'Active',
    color: 'lilac',
  },
  {
    id: 'staff-jade-lewis',
    name: 'Jade Lewis',
    email: 'jade.lewis@example.com',
    phone: '+1 (212) 555-0102',
    role: 'Stylist',
    specialization: 'Blowouts & finishing',
    serviceIds: ['service-signature-blowout', 'service-gloss-blowout'],
    workSchedule: createSchedule(mondayToFriday, '10:00', '18:00', '12:00', '12:45'),
    status: 'Active',
    color: 'rose',
  },
  {
    id: 'staff-sofia-kim',
    name: 'Sofia Kim',
    email: 'sofia.kim@example.com',
    phone: '+1 (212) 555-0103',
    role: 'Nail technician',
    specialization: 'Gel manicures',
    serviceIds: ['service-gel-manicure'],
    workSchedule: createSchedule(workingDays.slice(1, 6), '09:30', '17:30', '13:00', '13:30'),
    status: 'Active',
    color: 'sage',
  },
  {
    id: 'staff-mia-patel',
    name: 'Mia Patel',
    email: 'mia.patel@example.com',
    phone: '+1 (212) 555-0104',
    role: 'Stylist',
    specialization: 'Cuts & styling',
    serviceIds: ['service-cut-style', 'service-balayage-toner'],
    workSchedule: createSchedule(['Monday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], '09:00', '17:00', '12:30', '13:15'),
    status: 'Active',
    color: 'sand',
  },
  {
    id: 'staff-sample-05',
    name: 'Sample staff 05',
    email: 'sample.staff05@example.com',
    phone: '+1 (212) 555-0105',
    role: 'Stylist',
    specialization: 'Hair services',
    serviceIds: ['service-cut-style', 'service-signature-blowout'],
    workSchedule: createSchedule(mondayToFriday, '09:00', '17:00', '12:30', '13:15'),
    status: 'Active',
    color: 'lilac',
  },
  {
    id: 'staff-sample-06',
    name: 'Sample staff 06',
    email: 'sample.staff06@example.com',
    phone: '+1 (212) 555-0106',
    role: 'Colorist',
    specialization: 'Custom color',
    serviceIds: ['service-balayage-toner', 'service-gloss-blowout'],
    workSchedule: createSchedule(mondayToFriday, '11:00', '19:00', '15:00', '15:45'),
    status: 'Active',
    color: 'rose',
  },
  {
    id: 'staff-sample-07',
    name: 'Sample staff 07',
    email: 'sample.staff07@example.com',
    phone: '+1 (212) 555-0107',
    role: 'Nail technician',
    specialization: 'Manicures',
    serviceIds: ['service-gel-manicure'],
    workSchedule: createSchedule(mondayToFriday, '10:00', '18:00', '14:00', '14:30'),
    status: 'Active',
    color: 'sage',
  },
  {
    id: 'staff-sample-08',
    name: 'Sample staff 08',
    email: 'sample.staff08@example.com',
    phone: '+1 (212) 555-0108',
    role: 'Stylist',
    specialization: 'Styling & finishing',
    serviceIds: ['service-signature-blowout'],
    workSchedule: createSchedule(['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday'], '09:00', '17:00', '13:00', '14:00'),
    status: 'Active',
    color: 'sand',
  },
]

export function getWorkingDay(date: Date = new Date()): WorkingDay {
  return workingDays[(date.getDay() + 6) % 7]
}

export function getStaffAvatarLabel(name: string): string {
  const sampleNumber = /^Sample staff (\d+)$/i.exec(name)?.[1]
  return sampleNumber ? `S${sampleNumber.slice(-1)}` : getInitials(name)
}

export function getCurrentTimeKey(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

export function getActiveAssignedServices(
  staff: StaffMember,
  services: readonly SalonService[],
): SalonService[] {
  return getActiveServices(services).filter((service) => staff.serviceIds.includes(service.id))
}

export function getBookableStaffForService(
  staffMembers: readonly StaffMember[],
  serviceId: string,
  services: readonly SalonService[],
): StaffMember[] {
  const activeServiceIds = new Set(getActiveServices(services).map((service) => service.id))
  if (!activeServiceIds.has(serviceId)) return []
  return staffMembers.filter((staff) => (
    staff.status === 'Active' && staff.serviceIds.includes(serviceId)
  ))
}

export function isStaffAvailableAt(
  staff: StaffMember,
  day: WorkingDay,
  startTime: string,
  durationMinutes: number,
): boolean {
  if (staff.status !== 'Active') return false
  const shift = staff.workSchedule.find((item) => item.day === day)
  const appointmentStart = timeToMinutes(startTime)
  if (!shift || appointmentStart === null || durationMinutes <= 0) return false

  const shiftStart = timeToMinutes(shift.startTime)
  const shiftEnd = timeToMinutes(shift.endTime)
  const appointmentEnd = appointmentStart + durationMinutes
  if (shiftStart === null || shiftEnd === null || appointmentStart < shiftStart || appointmentEnd > shiftEnd) {
    return false
  }

  if (shift.breakStart && shift.breakEnd) {
    const breakStart = timeToMinutes(shift.breakStart)
    const breakEnd = timeToMinutes(shift.breakEnd)
    if (
      breakStart === null
      || breakEnd === null
      || (appointmentStart < breakEnd && appointmentEnd > breakStart)
    ) {
      return false
    }
  }

  return true
}

function timeToMinutes(value: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  if (!match) return null
  return Number(match[1]) * 60 + Number(match[2])
}

export function validateWorkSchedule(schedule: readonly StaffShift[]): string | null {
  if (schedule.length === 0) return 'Select at least one working day.'

  const shiftsByDay = new Map<WorkingDay, { start: number; end: number }>()
  for (const shift of schedule) {
    const start = timeToMinutes(shift.startTime)
    const end = timeToMinutes(shift.endTime)
    if (start === null || end === null || start >= end) {
      return `Enter valid working hours for ${shift.day}; shifts must end after they start.`
    }

    const existingShift = shiftsByDay.get(shift.day)
    if (existingShift && start < existingShift.end && end > existingShift.start) {
      return `Working hours overlap on ${shift.day}.`
    }
    if (existingShift) return `Only one shift per day is supported (${shift.day}).`
    shiftsByDay.set(shift.day, { start, end })

    const hasBreakStart = shift.breakStart.length > 0
    const hasBreakEnd = shift.breakEnd.length > 0
    if (hasBreakStart !== hasBreakEnd) {
      return `Enter both break times for ${shift.day}, or leave both blank.`
    }
    if (hasBreakStart && hasBreakEnd) {
      const breakStart = timeToMinutes(shift.breakStart)
      const breakEnd = timeToMinutes(shift.breakEnd)
      if (
        breakStart === null
        || breakEnd === null
        || breakStart < start
        || breakEnd > end
        || breakStart >= breakEnd
      ) {
        return `The break on ${shift.day} must fall within working hours.`
      }
    }
  }

  return null
}
