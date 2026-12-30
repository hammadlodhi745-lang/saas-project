import { CalendarDays, Mail, Phone, Scissors, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { EmptyState } from './EmptyState'
import {
  formatAppointmentDate,
  formatAppointmentTime,
  formatDurationMinutes,
} from '../data/dashboard'
import type { Appointment, SalonService } from '../data/dashboard'
import {
  getActiveAssignedServices,
  getStaffAvatarLabel,
  validateWorkSchedule,
  workingDays,
} from '../data/team'
import type { StaffMember, StaffMemberDraft, WorkingDay } from '../data/team'
import './StaffDialog.css'

export type StaffDialogMode = 'details' | 'add' | 'edit' | 'delete'

type StaffDialogProps = {
  staff: StaffMember | null
  staffMembers: StaffMember[]
  appointments: Appointment[]
  services: SalonService[]
  mode: StaffDialogMode
  onClose: () => void
  onModeChange: (mode: StaffDialogMode) => void
  onSave: (draft: StaffMemberDraft) => void
  onDelete: () => void
}

type ShiftField = 'startTime' | 'endTime' | 'breakStart' | 'breakEnd'

function createForm(staff: StaffMember | null, services: SalonService[]): StaffMemberDraft {
  const activeServiceIds = new Set(services.filter((service) => service.status === 'Active').map((service) => service.id))
  return {
    name: staff?.name ?? '',
    email: staff?.email ?? '',
    phone: staff?.phone ?? '',
    role: staff?.role ?? '',
    specialization: staff?.specialization ?? '',
    serviceIds: staff?.serviceIds.filter((serviceId) => activeServiceIds.has(serviceId)) ?? [],
    workSchedule: staff?.workSchedule.map((shift) => ({ ...shift })) ?? [],
    status: staff?.status ?? 'Active',
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

function getStatusClass(status: Appointment['status']): string {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
}

export function StaffDialog({
  staff,
  staffMembers,
  appointments,
  services,
  mode,
  onClose,
  onModeChange,
  onSave,
  onDelete,
}: StaffDialogProps) {
  const [form, setForm] = useState<StaffMemberDraft>(() => createForm(staff, services))
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const staffAppointments = staff
    ? appointments
      .filter((appointment) => appointment.staffId === staff.id)
      .sort((first, second) => (
        second.date.localeCompare(first.date) || second.time.localeCompare(first.time)
      ))
    : []
  const assignedServices = staff ? getActiveAssignedServices(staff, services) : []
  const activeServices = services.filter((service) => service.status === 'Active')

  const updateShift = (day: WorkingDay, field: ShiftField, value: string) => {
    setForm((current) => ({
      ...current,
      workSchedule: current.workSchedule.map((shift) => (
        shift.day === day ? { ...shift, [field]: value } : shift
      )),
    }))
    setError('')
  }

  const toggleWorkingDay = (day: WorkingDay, checked: boolean) => {
    setForm((current) => ({
      ...current,
      workSchedule: checked
        ? [...current.workSchedule, { day, startTime: '', endTime: '', breakStart: '', breakEnd: '' }]
        : current.workSchedule.filter((shift) => shift.day !== day),
    }))
    setError('')
  }

  const toggleService = (serviceId: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      serviceIds: checked
        ? [...new Set([...current.serviceIds, serviceId])]
        : current.serviceIds.filter((assignedId) => assignedId !== serviceId),
    }))
    setError('')
  }

  const updateTextField = (
    field: 'name' | 'email' | 'phone' | 'role' | 'specialization',
    value: string,
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
    setError('')
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim().toLocaleLowerCase()
    const phone = form.phone.trim()
    const role = form.role.trim()
    const specialization = form.specialization.trim()
    const phoneDigits = phone.replace(/\D/g, '')

    if (!name) {
      setError('Enter the team member’s name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    if (!/^[+0-9(). -]+$/.test(phone) || phoneDigits.length < 7) {
      setError('Enter a valid phone number.')
      return
    }
    if (staffMembers.some((existing) => (
      existing.id !== staff?.id && existing.email.toLocaleLowerCase() === email
    ))) {
      setError('A team member with this email address already exists.')
      return
    }
    if (!role) {
      setError('Enter a job role.')
      return
    }
    if (!specialization) {
      setError('Enter a specialization.')
      return
    }

    const scheduleError = validateWorkSchedule(form.workSchedule)
    if (scheduleError) {
      setError(scheduleError)
      return
    }

    const activeServiceIds = new Set(activeServices.map((service) => service.id))
    if (form.serviceIds.some((serviceId) => !activeServiceIds.has(serviceId))) {
      setError('Only active services can be assigned to team members.')
      return
    }

    onSave({
      ...form,
      name,
      email,
      phone,
      role,
      specialization,
      serviceIds: [...new Set(form.serviceIds)],
      workSchedule: [...form.workSchedule].sort(
        (first, second) => workingDays.indexOf(first.day) - workingDays.indexOf(second.day),
      ),
    })
  }

  const title = mode === 'add'
    ? 'Add team member'
    : mode === 'edit'
      ? 'Edit team member'
      : mode === 'delete'
        ? 'Remove team member'
        : 'Team member profile'

  return (
    <div
      className="appointment-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="appointment-dialog staff-dialog" role="dialog" aria-modal="true" aria-labelledby="staff-dialog-title">
        <header className="appointment-dialog-header">
          <div>
            <p className="eyebrow">TEAM MANAGEMENT</p>
            <h2 id="staff-dialog-title">{title}</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog" autoFocus>
            <X size={17} />
          </button>
        </header>

        {(mode === 'add' || mode === 'edit') && (
          <form className="staff-form" onSubmit={handleSave}>
            <p className="dialog-description">
              {mode === 'add'
                ? 'Add a profile to your local team list.'
                : 'Update contact details, service assignments, and availability.'}
            </p>
            <div className="staff-form-grid">
              <label>
                Full name
                <input
                  autoComplete="name"
                  maxLength={80}
                  value={form.name}
                  onChange={(event) => updateTextField('name', event.target.value)}
                  required
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  value={form.email}
                  onChange={(event) => updateTextField('email', event.target.value)}
                  required
                />
              </label>
              <label>
                Phone
                <input
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  value={form.phone}
                  onChange={(event) => updateTextField('phone', event.target.value)}
                  required
                />
              </label>
              <label>
                Job role
                <input
                  maxLength={60}
                  value={form.role}
                  onChange={(event) => updateTextField('role', event.target.value)}
                  required
                />
              </label>
              <label>
                Specialization
                <input
                  maxLength={80}
                  value={form.specialization}
                  onChange={(event) => updateTextField('specialization', event.target.value)}
                  required
                />
              </label>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) => {
                    const status = event.target.value
                    if (status === 'Active' || status === 'Inactive') {
                      setForm((current) => ({ ...current, status }))
                      setError('')
                    }
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>

            <fieldset className="staff-form-section">
              <legend>Assigned salon services</legend>
              <p className="staff-form-help">Only active services can be assigned for new bookings.</p>
              {activeServices.length === 0 ? (
                <EmptyState icon={Scissors} title="No active services" description="Activate a salon service before assigning it to staff." />
              ) : (
                <div className="staff-service-options">
                  {activeServices.map((service) => (
                    <label className="staff-checkbox-option" key={service.id}>
                      <input
                        type="checkbox"
                        checked={form.serviceIds.includes(service.id)}
                        onChange={(event) => toggleService(service.id, event.target.checked)}
                      />
                      <span>{service.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>

            <fieldset className="staff-form-section">
              <legend>Working days and hours</legend>
              <p className="staff-form-help">Set one shift per day. Shifts cannot cross midnight; break times are optional but must be entered as a pair.</p>
              <div className="staff-schedule-editor">
                {workingDays.map((day) => {
                  const shift = form.workSchedule.find((item) => item.day === day)
                  return (
                    <div className={`staff-day-editor${shift ? ' is-selected' : ''}`} key={day}>
                      <label className="staff-day-toggle">
                        <input
                          type="checkbox"
                          checked={Boolean(shift)}
                          onChange={(event) => toggleWorkingDay(day, event.target.checked)}
                        />
                        <span>{day}</span>
                      </label>
                      {shift && (
                        <div className="staff-time-fields">
                          <label>
                            Start
                            <input
                              type="time"
                              value={shift.startTime}
                              onChange={(event) => updateShift(day, 'startTime', event.target.value)}
                              required
                            />
                          </label>
                          <label>
                            End
                            <input
                              type="time"
                              value={shift.endTime}
                              onChange={(event) => updateShift(day, 'endTime', event.target.value)}
                              required
                            />
                          </label>
                          <label>
                            Break starts
                            <input
                              type="time"
                              value={shift.breakStart}
                              onChange={(event) => updateShift(day, 'breakStart', event.target.value)}
                            />
                          </label>
                          <label>
                            Break ends
                            <input
                              type="time"
                              value={shift.breakEnd}
                              onChange={(event) => updateShift(day, 'breakEnd', event.target.value)}
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </fieldset>

            {error && <p className="staff-form-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Cancel</button>
              <button className="dialog-primary-button" type="submit">{mode === 'add' ? 'Add member' : 'Save changes'}</button>
            </footer>
          </form>
        )}

        {mode === 'details' && staff && (
          <div className="staff-profile-content">
            <div className="staff-profile-identity">
              <span className={`staff-avatar avatar-${staff.color}`} aria-hidden="true">{getStaffAvatarLabel(staff.name)}</span>
              <div>
                <h3>{staff.name}</h3>
                <span className={`staff-status-badge ${staff.status === 'Active' ? 'is-active' : 'is-inactive'}`}>{staff.status}</span>
              </div>
            </div>
            <div className="staff-profile-contact">
              <span><Mail size={14} />{staff.email}</span>
              <span><Phone size={14} />{staff.phone}</span>
              <span><UserRound size={14} />{staff.role} · {staff.specialization}</span>
            </div>
            <section className="staff-profile-section" aria-labelledby="staff-services-title">
              <div className="staff-dialog-section-heading">
                <h3 id="staff-services-title">Assigned active services</h3>
                <span>{assignedServices.length} assigned</span>
              </div>
              {assignedServices.length === 0 ? (
                <EmptyState icon={Scissors} title="No active services assigned" description="Assign active salon services when editing this profile." />
              ) : (
                <ul className="staff-assigned-service-list">
                  {assignedServices.map((service) => (
                    <li key={service.id}>
                      <span>{service.name}</span>
                      <span>{formatDurationMinutes(service.durationMinutes)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="staff-profile-section" aria-labelledby="staff-schedule-title">
              <div className="staff-dialog-section-heading">
                <h3 id="staff-schedule-title">Working schedule</h3>
                <span>{staff.workSchedule.length} days</span>
              </div>
              <ul className="staff-schedule-list">
                {staff.workSchedule.map((shift) => (
                  <li key={shift.day}>
                    <strong>{shift.day}</strong>
                    <span>{formatAppointmentTime(shift.startTime)} – {formatAppointmentTime(shift.endTime)}</span>
                    <small>
                      {shift.breakStart && shift.breakEnd
                        ? `Break ${formatAppointmentTime(shift.breakStart)} – ${formatAppointmentTime(shift.breakEnd)}`
                        : 'No break scheduled'}
                    </small>
                  </li>
                ))}
              </ul>
            </section>
            <section className="staff-profile-section" aria-labelledby="staff-history-title">
              <div className="staff-dialog-section-heading">
                <h3 id="staff-history-title">Appointment history</h3>
                <span>{staffAppointments.length} records</span>
              </div>
              {staffAppointments.length === 0 ? (
                <EmptyState icon={CalendarDays} title="No appointments yet" description="Appointments assigned to this team member will appear here." />
              ) : (
                <ul className="staff-appointment-history">
                  {staffAppointments.map((appointment) => (
                    <li key={appointment.id}>
                      <span className="staff-history-date">{formatAppointmentDate(appointment.date, true)}</span>
                      <span className="staff-history-copy">
                        <strong>{appointment.client}</strong>
                        <small>{formatAppointmentTime(appointment.time)} · {appointment.service}</small>
                      </span>
                      <span className={`status-pill ${getStatusClass(appointment.status)}`}>{appointment.status}</span>
                      {appointment.amount !== null && <span className="staff-history-amount">{formatCurrency(appointment.amount)}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Close</button>
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('edit')}>Edit profile</button>
              <button className="dialog-danger-button" type="button" onClick={() => onModeChange('delete')}>Remove member</button>
            </footer>
          </div>
        )}

        {mode === 'delete' && staff && (
          <div className="staff-delete-confirmation">
            <p className="dialog-description">
              Remove <strong>{staff.name}</strong> from this team?
            </p>
            <p className="cancel-note">
              Their profile will be removed from this session. Existing appointments remain unchanged with their saved staff details.
            </p>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('details')}>Keep member</button>
              <button className="dialog-danger-button" type="button" onClick={onDelete}>Confirm removal</button>
            </footer>
          </div>
        )}
      </section>
    </div>
  )
}
