import { ImagePlus, LockKeyhole, Upload, X } from 'lucide-react'
import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { DashboardHeader } from '../components/DashboardHeader'
import { SettingsSection } from '../components/SettingsSection'
import { Sidebar } from '../components/Sidebar'
import { businessDays, currencyCodes, validateBusinessHours } from '../data/settings'
import type {
  BusinessDay,
  BusinessDayHours,
  BusinessProfileSettings,
  BookingPreferences,
  NotificationChannels,
  SalonSettings,
} from '../data/settings'
import type { SalonProfile } from '../data/dashboard'
import './SettingsPage.css'

type SettingsPageProps = {
  settings: SalonSettings
  profile: SalonProfile
  appointmentCount: number
  onSave: (settings: SalonSettings) => void
}

type SettingsGroup = keyof SalonSettings

const timeZones = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Kolkata',
  'Australia/Sydney',
  'UTC',
]

function SettingField({
  label,
  hint,
  fullWidth = false,
  children,
}: {
  label: string
  hint?: string
  fullWidth?: boolean
  children: ReactNode
}) {
  return (
    <label className={`settings-field${fullWidth ? ' settings-field-full' : ''}`}>
      <span className="settings-field-label">{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

function copySettingsGroup<K extends SettingsGroup>(
  settings: SalonSettings,
  group: K,
): SalonSettings[K] {
  return settings[group]
}

export function SettingsPage({
  settings,
  profile,
  appointmentCount,
  onSave,
}: SettingsPageProps) {
  const [draft, setDraft] = useState(settings)
  const [lastSavedGroup, setLastSavedGroup] = useState<SettingsGroup | null>(null)
  const [hoursError, setHoursError] = useState('')
  const [profileError, setProfileError] = useState('')
  const [logoError, setLogoError] = useState('')
  const [isReadingLogo, setIsReadingLogo] = useState(false)

  const updateGroup = <K extends SettingsGroup>(group: K, value: SalonSettings[K]) => {
    setDraft((current) => ({ ...current, [group]: value }))
    setLastSavedGroup((savedGroup) => savedGroup === group ? null : savedGroup)
    if (group === 'businessProfile' || group === 'account') setProfileError('')
  }

  const updateBusinessProfile = <K extends keyof BusinessProfileSettings>(
    field: K,
    value: BusinessProfileSettings[K],
  ) => {
    updateGroup('businessProfile', { ...draft.businessProfile, [field]: value })
  }

  const updateHours = <K extends keyof BusinessDayHours>(
    day: BusinessDay,
    field: K,
    value: BusinessDayHours[K],
  ) => {
    updateGroup('businessHours', {
      ...draft.businessHours,
      [day]: { ...draft.businessHours[day], [field]: value },
    })
    setHoursError('')
  }

  const updateBookingPreference = <K extends keyof BookingPreferences>(
    field: K,
    value: BookingPreferences[K],
  ) => {
    updateGroup('bookingPreferences', { ...draft.bookingPreferences, [field]: value })
  }

  const updateNotificationChannel = (
    type: 'confirmation' | 'cancellation' | 'reminder',
    channel: keyof NotificationChannels,
    checked: boolean,
  ) => {
    updateGroup('notifications', {
      ...draft.notifications,
      [type]: { ...draft.notifications[type], [channel]: checked },
    })
  }

  const isDirty = (group: SettingsGroup) => (
    JSON.stringify(draft[group]) !== JSON.stringify(copySettingsGroup(settings, group))
  )

  const cancelGroup = (group: SettingsGroup) => {
    setDraft((current) => ({ ...current, [group]: copySettingsGroup(settings, group) }))
    setLastSavedGroup(null)
    if (group === 'businessHours') setHoursError('')
    if (group === 'businessProfile') {
      setLogoError('')
      setProfileError('')
    }
  }

  const submitGroup = (group: SettingsGroup) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (group === 'businessHours') {
      const error = validateBusinessHours(draft.businessHours)
      setHoursError(error ?? '')
      if (error) return
    }
    const nextSettings = { ...settings }
    if (group === 'businessProfile') {
      const businessProfile = draft.businessProfile
      if (!businessProfile.salonName.trim() || !businessProfile.location.trim()) {
        setProfileError('Enter a salon name and location.')
        return
      }
      if (
        businessProfile.businessPhone.trim()
        && (
          !/^[+0-9(). -]+$/.test(businessProfile.businessPhone.trim())
          || businessProfile.businessPhone.replace(/\D/g, '').length < 7
        )
      ) {
        setProfileError('Enter a valid business phone number with at least 7 digits.')
        return
      }
      nextSettings.businessProfile = {
        ...businessProfile,
        salonName: businessProfile.salonName.trim(),
        location: businessProfile.location.trim(),
        businessEmail: businessProfile.businessEmail.trim().toLocaleLowerCase(),
        businessPhone: businessProfile.businessPhone.trim(),
        address: businessProfile.address.trim(),
        description: businessProfile.description.trim(),
      }
      setDraft((current) => ({ ...current, businessProfile: nextSettings.businessProfile }))
      setProfileError('')
    } else if (group === 'account') {
      if (!draft.account.ownerName.trim() || !draft.account.ownerEmail.trim()) {
        setProfileError('Enter an owner name and email address.')
        return
      }
      nextSettings.account = {
        ownerName: draft.account.ownerName.trim(),
        ownerEmail: draft.account.ownerEmail.trim().toLocaleLowerCase(),
      }
      setDraft((current) => ({ ...current, account: nextSettings.account }))
      setProfileError('')
    } else if (group === 'businessHours') {
      nextSettings.businessHours = draft.businessHours
    } else if (group === 'bookingPreferences') {
      nextSettings.bookingPreferences = draft.bookingPreferences
    } else {
      nextSettings.notifications = draft.notifications
    }
    onSave(nextSettings)
    setLastSavedGroup(group)
  }

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setLogoError('Choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Choose an image smaller than 2 MB.')
      return
    }

    setLogoError('')
    setIsReadingLogo(true)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setLogoError('The image preview could not be loaded. Try another file.')
        setIsReadingLogo(false)
        return
      }
      updateBusinessProfile('logoDataUrl', reader.result)
      setIsReadingLogo(false)
    }
    reader.onerror = () => {
      setLogoError('The image preview could not be loaded. Try another file.')
      setIsReadingLogo(false)
    }
    reader.readAsDataURL(file)
  }

  const currentDayCount = businessDays.filter((day) => draft.businessHours[day].isOpen).length
  const groupStatus = (group: SettingsGroup) => (
    lastSavedGroup === group && !isDirty(group) ? 'Saved in this browser session.' : undefined
  )

  return (
    <div className="app-shell">
      <Sidebar profile={profile} appointmentCount={appointmentCount} />
      <main className="main-content">
        <DashboardHeader profile={profile} pageTitle="Settings" />
        <div className="dashboard-content settings-page-content">
          <section className="settings-page-heading" aria-labelledby="settings-page-title">
            <div>
              <p className="eyebrow">WORKSPACE PREFERENCES</p>
              <h1 id="settings-page-title">Settings</h1>
              <p className="welcome-copy">Manage business details, hours, booking preferences, and account settings.</p>
            </div>
          </section>

          <p className="settings-session-notice">
            Changes are saved to shared browser state for this session and reset when you refresh. Email/SMS delivery and online booking enforcement require service integrations.
          </p>

          <nav className="settings-section-nav" aria-label="Settings sections">
            <a href="#business-profile">Business profile</a>
            <a href="#business-hours">Business hours</a>
            <a href="#booking-preferences">Booking preferences</a>
            <a href="#notifications">Notifications</a>
            <a href="#account-preferences">Account</a>
          </nav>

          <div className="settings-sections">
            <SettingsSection
              id="business-profile"
              title="Business profile"
              description="Your salon identity and contact details appear throughout the workspace."
              isDirty={isDirty('businessProfile')}
              statusMessage={groupStatus('businessProfile')}
              onSubmit={submitGroup('businessProfile')}
              onCancel={() => cancelGroup('businessProfile')}
            >
              <div className="settings-logo-row">
                <div className="settings-logo-preview" aria-label="Salon logo preview">
                  {draft.businessProfile.logoDataUrl
                    ? <img src={draft.businessProfile.logoDataUrl} alt="" />
                    : <ImagePlus size={22} strokeWidth={1.6} />}
                </div>
                <div className="settings-logo-copy">
                  <strong>Salon logo</strong>
                  <span>JPG, PNG, or WebP · up to 2 MB</span>
                  <label className="settings-upload-button">
                    <Upload size={13} /> Choose image
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleLogoChange}
                      aria-label="Upload salon logo"
                    />
                  </label>
                  {isReadingLogo && <small role="status">Preparing local preview…</small>}
                  {logoError && <small className="settings-field-error" role="alert">{logoError}</small>}
                </div>
                {draft.businessProfile.logoDataUrl && (
                  <button
                    className="settings-remove-logo"
                    type="button"
                    aria-label="Remove salon logo"
                    onClick={() => updateBusinessProfile('logoDataUrl', '')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="settings-form-grid">
                <SettingField label="Salon name">
                  <input
                    autoComplete="organization"
                    value={draft.businessProfile.salonName}
                    onChange={(event) => updateBusinessProfile('salonName', event.target.value)}
                    maxLength={80}
                    required
                  />
                </SettingField>
                <SettingField label="Location">
                  <input
                    value={draft.businessProfile.location}
                    onChange={(event) => updateBusinessProfile('location', event.target.value)}
                    maxLength={100}
                    required
                  />
                </SettingField>
                <SettingField label="Business email">
                  <input
                    type="email"
                    autoComplete="email"
                    value={draft.businessProfile.businessEmail}
                    onChange={(event) => updateBusinessProfile('businessEmail', event.target.value)}
                    maxLength={254}
                  />
                </SettingField>
                <SettingField label="Business phone">
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={draft.businessProfile.businessPhone}
                    onChange={(event) => updateBusinessProfile('businessPhone', event.target.value)}
                    maxLength={24}
                  />
                </SettingField>
                <SettingField label="Street address" fullWidth>
                  <input
                    autoComplete="street-address"
                    value={draft.businessProfile.address}
                    onChange={(event) => updateBusinessProfile('address', event.target.value)}
                    maxLength={160}
                    placeholder="Add a street address"
                  />
                </SettingField>
                <SettingField label="Business description" fullWidth>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={draft.businessProfile.description}
                    onChange={(event) => updateBusinessProfile('description', event.target.value)}
                    placeholder="Describe your salon for your workspace profile."
                  />
                </SettingField>
                <SettingField label="Currency" hint="Amounts are reformatted without exchange-rate conversion.">
                  <select
                    value={draft.businessProfile.currency}
                    onChange={(event) => {
                      const currency = currencyCodes.find((code) => code === event.target.value)
                      if (currency) updateBusinessProfile('currency', currency)
                    }}
                  >
                    {currencyCodes.map((currency) => <option key={currency} value={currency}>{currency}</option>)}
                  </select>
                </SettingField>
                <SettingField label="Time zone">
                  <select
                    value={draft.businessProfile.timeZone}
                    onChange={(event) => updateBusinessProfile('timeZone', event.target.value)}
                  >
                    {timeZones.map((timeZone) => <option key={timeZone} value={timeZone}>{timeZone}</option>)}
                  </select>
                </SettingField>
              </div>
              <p className="settings-integration-note">
                The selected time zone is saved as a business preference; current scheduling and date calculations use the browser’s local time.
              </p>
              {profileError && <p className="settings-field-error" role="alert">{profileError}</p>}
            </SettingsSection>

            <SettingsSection
              id="business-hours"
              title="Business hours"
              description="Configure your salon’s weekly opening window and an optional daily break."
              isDirty={isDirty('businessHours')}
              statusMessage={groupStatus('businessHours')}
              onSubmit={submitGroup('businessHours')}
              onCancel={() => cancelGroup('businessHours')}
            >
              {currentDayCount === 0 && (
                <p className="settings-empty-note" role="status">
                  No business hours are configured yet. Choose the days your salon is open to add its hours.
                </p>
              )}
              <div className="settings-hours-list">
                {businessDays.map((day) => {
                  const hours = draft.businessHours[day]
                  return (
                    <div className={`settings-hours-row${hours.isOpen ? ' is-open' : ''}`} key={day}>
                      <label className="settings-day-toggle">
                        <input
                          type="checkbox"
                          checked={hours.isOpen}
                          onChange={(event) => updateHours(day, 'isOpen', event.target.checked)}
                        />
                        <span>{day}</span>
                        <small>{hours.isOpen ? 'Open' : 'Closed'}</small>
                      </label>
                      <div className="settings-hours-fields">
                        <SettingField label="Opens">
                          <input
                            type="time"
                            value={hours.openTime}
                            disabled={!hours.isOpen}
                            aria-label={`${day} opening time`}
                            onChange={(event) => updateHours(day, 'openTime', event.target.value)}
                          />
                        </SettingField>
                        <SettingField label="Closes">
                          <input
                            type="time"
                            value={hours.closeTime}
                            disabled={!hours.isOpen}
                            aria-label={`${day} closing time`}
                            onChange={(event) => updateHours(day, 'closeTime', event.target.value)}
                          />
                        </SettingField>
                        <SettingField label="Break starts">
                          <input
                            type="time"
                            value={hours.breakStart}
                            disabled={!hours.isOpen}
                            aria-label={`${day} break start`}
                            onChange={(event) => updateHours(day, 'breakStart', event.target.value)}
                          />
                        </SettingField>
                        <SettingField label="Break ends">
                          <input
                            type="time"
                            value={hours.breakEnd}
                            disabled={!hours.isOpen}
                            aria-label={`${day} break end`}
                            onChange={(event) => updateHours(day, 'breakEnd', event.target.value)}
                          />
                        </SettingField>
                      </div>
                    </div>
                  )
                })}
              </div>
              {hoursError && <p className="settings-field-error" role="alert">{hoursError}</p>}
              <p className="settings-integration-note">
                Staff availability in Team remains the source used by the current appointment flow; these salon-wide hours are saved for configuration.
              </p>
            </SettingsSection>

            <SettingsSection
              id="booking-preferences"
              title="Booking preferences"
              description="Set the default booking rules and time increments for future online booking."
              isDirty={isDirty('bookingPreferences')}
              statusMessage={groupStatus('bookingPreferences')}
              onSubmit={submitGroup('bookingPreferences')}
              onCancel={() => cancelGroup('bookingPreferences')}
            >
              <div className="settings-form-grid">
                <SettingField label="Default appointment duration" hint="Saved for future booking integrations; existing services keep their configured duration.">
                  <span className="settings-input-with-unit">
                    <input
                      type="number"
                      min={5}
                      max={600}
                      step={5}
                      value={draft.bookingPreferences.defaultAppointmentDuration}
                      onChange={(event) => updateBookingPreference('defaultAppointmentDuration', Number(event.target.value))}
                      required
                    />
                    <span>minutes</span>
                  </span>
                </SettingField>
                <SettingField label="Booking slot increments" hint="Saved for online booking; the current appointment form keeps its existing increments.">
                  <select
                    value={draft.bookingPreferences.bookingSlotIntervalMinutes}
                    onChange={(event) => {
                      const slotInterval = Number(event.target.value)
                      if (slotInterval === 15 || slotInterval === 30 || slotInterval === 60) {
                        updateBookingPreference('bookingSlotIntervalMinutes', slotInterval)
                      }
                    }}
                  >
                    <option value={15}>Every 15 minutes</option>
                    <option value={30}>Every 30 minutes</option>
                    <option value={60}>Every 60 minutes</option>
                  </select>
                </SettingField>
                <SettingField label="Minimum booking notice">
                  <span className="settings-input-with-unit">
                    <input
                      type="number"
                      min={0}
                      max={720}
                      value={draft.bookingPreferences.minimumBookingNoticeHours}
                      onChange={(event) => updateBookingPreference('minimumBookingNoticeHours', Number(event.target.value))}
                      required
                    />
                    <span>hours</span>
                  </span>
                </SettingField>
                <SettingField label="Advance booking limit">
                  <span className="settings-input-with-unit">
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={draft.bookingPreferences.advanceBookingDays}
                      onChange={(event) => updateBookingPreference('advanceBookingDays', Number(event.target.value))}
                      required
                    />
                    <span>days</span>
                  </span>
                </SettingField>
                <SettingField label="Cancellation policy" fullWidth hint="Optional · up to 1,000 characters">
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={draft.bookingPreferences.cancellationPolicy}
                    onChange={(event) => updateBookingPreference('cancellationPolicy', event.target.value)}
                    placeholder="Add your cancellation and rescheduling terms."
                  />
                </SettingField>
              </div>
              <p className="settings-integration-note">
                These preferences are saved in this session. Current availability continues to use service durations and team schedules; booking limits and cancellation policies require booking-rule integration.
              </p>
            </SettingsSection>

            <SettingsSection
              id="notifications"
              title="Notifications"
              description="Choose which customer messages you plan to send for each appointment event."
              isDirty={isDirty('notifications')}
              statusMessage={groupStatus('notifications')}
              onSubmit={submitGroup('notifications')}
              onCancel={() => cancelGroup('notifications')}
            >
              <div className="settings-notification-grid" role="group" aria-label="Notification channels">
                <div className="settings-notification-header">
                  <span>Appointment event</span>
                  <span>Email</span>
                  <span>SMS</span>
                </div>
                {([
                  ['confirmation', 'Booking confirmation'],
                  ['cancellation', 'Cancellation update'],
                  ['reminder', 'Appointment reminder'],
                ] as const).map(([key, label]) => (
                  <div className="settings-notification-row" key={key}>
                    <strong>{label}</strong>
                    {(['email', 'sms'] as const).map((channel) => (
                      <label className="settings-checkbox-cell" key={channel}>
                        <input
                          type="checkbox"
                          checked={draft.notifications[key][channel]}
                          aria-label={`${label} ${channel}`}
                          onChange={(event) => updateNotificationChannel(key, channel, event.target.checked)}
                        />
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <div className="settings-form-grid settings-notification-options">
                <SettingField label="Reminder lead time">
                  <span className="settings-input-with-unit">
                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={draft.notifications.reminderHoursBefore}
                      onChange={(event) => updateGroup('notifications', {
                        ...draft.notifications,
                        reminderHoursBefore: Number(event.target.value),
                      })}
                      required
                    />
                    <span>hours before</span>
                  </span>
                </SettingField>
              </div>
              <p className="settings-integration-note">
                Delivery is not active in this frontend. Sending messages requires a connected email or SMS provider.
              </p>
            </SettingsSection>

            <SettingsSection
              id="account-preferences"
              title="Account preferences"
              description="Update the owner profile shown across your workspace."
              isDirty={isDirty('account')}
              statusMessage={groupStatus('account')}
              onSubmit={submitGroup('account')}
              onCancel={() => cancelGroup('account')}
            >
              <div className="settings-form-grid">
                <SettingField label="Owner name">
                  <input
                    autoComplete="name"
                    value={draft.account.ownerName}
                    onChange={(event) => updateGroup('account', { ...draft.account, ownerName: event.target.value })}
                    maxLength={80}
                    required
                  />
                </SettingField>
                <SettingField label="Owner email">
                  <input
                    type="email"
                    autoComplete="email"
                    value={draft.account.ownerEmail}
                    onChange={(event) => updateGroup('account', { ...draft.account, ownerEmail: event.target.value })}
                    maxLength={254}
                    required
                  />
                </SettingField>
              </div>
              {profileError && <p className="settings-field-error" role="alert">{profileError}</p>}
              <div className="settings-password-placeholder">
                <span className="settings-password-icon"><LockKeyhole size={16} /></span>
                <div>
                  <strong>Password settings</strong>
                  <p>Authentication is not connected. Password changes will be available after account services are integrated.</p>
                </div>
                <button type="button" disabled>Manage password</button>
              </div>
            </SettingsSection>
          </div>
          <p className="settings-page-footer">SalonFlow settings · session-only prototype</p>
        </div>
      </main>
    </div>
  )
}
