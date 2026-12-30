import { CalendarDays, Clock3, Mail, Phone, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  formatAppointmentDate,
  formatAppointmentTime,
  todayDate,
} from '../data/dashboard'
import type { Appointment } from '../data/dashboard'
import './AppointmentDialog.css'

export type AppointmentDialogMode = 'details' | 'reschedule' | 'cancel'

type AppointmentDialogProps = {
  appointment: Appointment
  mode: AppointmentDialogMode
  onClose: () => void
  onModeChange: (mode: AppointmentDialogMode) => void
  onConfirmReschedule: (date: string, time: string) => boolean
  onConfirmCancel: () => void
}

function getStatusClass(status: Appointment['status']): string {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
}

export function AppointmentDialog({
  appointment,
  mode,
  onClose,
  onModeChange,
  onConfirmReschedule,
  onConfirmCancel,
}: AppointmentDialogProps) {
  const [date, setDate] = useState(appointment.date)
  const [time, setTime] = useState(appointment.time)
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleReschedule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onConfirmReschedule(date, time)) {
      setError('Choose a future date and time to continue.')
    }
  }

  const title = mode === 'details'
    ? 'Appointment details'
    : mode === 'reschedule'
      ? 'Reschedule appointment'
      : 'Cancel appointment'

  return (
    <div className="appointment-dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="appointment-dialog" role="dialog" aria-modal="true" aria-labelledby="appointment-dialog-title">
        <header className="appointment-dialog-header">
          <div>
            <p className="eyebrow">APPOINTMENT</p>
            <h2 id="appointment-dialog-title">{title}</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog" autoFocus>
            <X size={17} />
          </button>
        </header>

        {mode === 'details' && (
          <>
            <div className="dialog-customer">
              <span className={`customer-avatar customer-avatar-${appointment.color}`} aria-hidden="true">
                {appointment.client.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}
              </span>
              <div>
                <strong>{appointment.client}</strong>
                <span className={`status-pill ${getStatusClass(appointment.status)}`}>{appointment.status}</span>
              </div>
            </div>
            <dl className="appointment-detail-list">
              <div><dt><CalendarDays size={15} /> Date</dt><dd>{formatAppointmentDate(appointment.date, true)}</dd></div>
              <div><dt><Clock3 size={15} /> Time</dt><dd>{formatAppointmentTime(appointment.time)}</dd></div>
              <div><dt>Service</dt><dd>{appointment.service}</dd></div>
              <div><dt>Staff member</dt><dd>{appointment.staff}</dd></div>
              <div><dt><Phone size={14} /> Phone</dt><dd>{appointment.phone}</dd></div>
              <div><dt><Mail size={14} /> Email</dt><dd>{appointment.email}</dd></div>
            </dl>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Close</button>
              {appointment.status !== 'Cancelled' && (
                <>
                  <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('reschedule')}>Reschedule</button>
                  <button className="dialog-danger-button" type="button" onClick={() => onModeChange('cancel')}>Cancel appointment</button>
                </>
              )}
            </footer>
          </>
        )}

        {mode === 'reschedule' && (
          <form className="appointment-dialog-form" onSubmit={handleReschedule}>
            <p className="dialog-description">
              Choose a new date and time for {appointment.client}. The appointment will only change after you confirm.
            </p>
            <label>
              <span>New date</span>
              <input type="date" value={date} min={todayDate} onChange={(event) => setDate(event.target.value)} required />
            </label>
            <label>
              <span>New time</span>
              <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
            </label>
            {error && <p className="dialog-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('details')}>Back</button>
              <button className="dialog-primary-button" type="submit">Confirm reschedule</button>
            </footer>
          </form>
        )}

        {mode === 'cancel' && (
          <div className="cancel-confirmation">
            <p className="dialog-description">
              Cancel {appointment.client}’s {appointment.service} appointment on {formatAppointmentDate(appointment.date)} at {formatAppointmentTime(appointment.time)}?
            </p>
            <p className="cancel-note">This updates the appointment status to Cancelled in this session.</p>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('details')}>Keep appointment</button>
              <button className="dialog-danger-button" type="button" onClick={onConfirmCancel}>Confirm cancellation</button>
            </footer>
          </div>
        )}
      </section>
    </div>
  )
}
