import { salonProfile } from './dashboard'
import type { SalonProfile } from './dashboard'

export const currencyCodes = ['USD', 'CAD', 'EUR', 'GBP'] as const
export type CurrencyCode = (typeof currencyCodes)[number]

export const businessDays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const
export type BusinessDay = (typeof businessDays)[number]

export type BusinessProfileSettings = Omit<SalonProfile, 'ownerName' | 'logoDataUrl'> & {
  businessEmail: string
  businessPhone: string
  address: string
  description: string
  logoDataUrl: string
  currency: CurrencyCode
  timeZone: string
}

export type BusinessDayHours = {
  isOpen: boolean
  openTime: string
  closeTime: string
  breakStart: string
  breakEnd: string
}

export type BusinessHoursSettings = Record<BusinessDay, BusinessDayHours>

export type BookingPreferences = {
  defaultAppointmentDuration: number
  cancellationPolicy: string
  minimumBookingNoticeHours: number
  advanceBookingDays: number
  bookingSlotIntervalMinutes: 15 | 30 | 60
}

export type NotificationChannels = {
  email: boolean
  sms: boolean
}

export type NotificationPreferences = {
  confirmation: NotificationChannels
  cancellation: NotificationChannels
  reminder: NotificationChannels
  reminderHoursBefore: number
}

export type AccountPreferences = {
  ownerName: string
  ownerEmail: string
}

export type SalonSettings = {
  businessProfile: BusinessProfileSettings
  businessHours: BusinessHoursSettings
  bookingPreferences: BookingPreferences
  notifications: NotificationPreferences
  account: AccountPreferences
}

function closedDay(): BusinessDayHours {
  return {
    isOpen: false,
    openTime: '',
    closeTime: '',
    breakStart: '',
    breakEnd: '',
  }
}

export function createDefaultSalonSettings(): SalonSettings {
  return {
    businessProfile: {
      salonName: salonProfile.salonName,
      location: salonProfile.location,
      businessEmail: '',
      businessPhone: '',
      address: '',
      description: '',
      logoDataUrl: '',
      currency: 'USD',
      timeZone: 'America/New_York',
    },
    businessHours: {
      Monday: closedDay(),
      Tuesday: closedDay(),
      Wednesday: closedDay(),
      Thursday: closedDay(),
      Friday: closedDay(),
      Saturday: closedDay(),
      Sunday: closedDay(),
    },
    bookingPreferences: {
      defaultAppointmentDuration: 30,
      cancellationPolicy: '',
      minimumBookingNoticeHours: 2,
      advanceBookingDays: 60,
      bookingSlotIntervalMinutes: 15,
    },
    notifications: {
      confirmation: { email: false, sms: false },
      cancellation: { email: false, sms: false },
      reminder: { email: false, sms: false },
      reminderHoursBefore: 24,
    },
    account: {
      ownerName: salonProfile.ownerName,
      ownerEmail: '',
    },
  }
}

export function getSalonProfile(settings: SalonSettings): SalonProfile {
  return {
    salonName: settings.businessProfile.salonName,
    location: settings.businessProfile.location,
    ownerName: settings.account.ownerName,
    logoDataUrl: settings.businessProfile.logoDataUrl,
  }
}

export function validateBusinessHours(hours: BusinessHoursSettings): string | null {
  for (const day of businessDays) {
    const schedule = hours[day]
    if (!schedule.isOpen) continue

    if (!schedule.openTime || !schedule.closeTime) {
      return `Set both opening and closing times for ${day}.`
    }
    if (schedule.openTime >= schedule.closeTime) {
      return `Closing time must be later than opening time on ${day}.`
    }

    const hasBreakStart = schedule.breakStart.length > 0
    const hasBreakEnd = schedule.breakEnd.length > 0
    if (hasBreakStart !== hasBreakEnd) {
      return `Set both break times for ${day}, or leave both blank.`
    }
    if (
      hasBreakStart
      && (
        schedule.breakStart >= schedule.breakEnd
        || schedule.breakStart < schedule.openTime
        || schedule.breakEnd > schedule.closeTime
      )
    ) {
      return `The break on ${day} must fall within working hours.`
    }
  }
  return null
}
