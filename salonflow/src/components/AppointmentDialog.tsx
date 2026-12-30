import { CalendarDays, Clock3, Mail, Phone, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  formatDurationMinutes,
  formatAppointmentDate,
  formatAppointmentTime,
  todayDate,
} from '../data/dashboard'
import type { Appointment } from '../data/dashboard'
import './AppointmentDialog.css'

export type AppointmentDialogMode = 'details' | 'reschedule' | 'cancel' | 'complete'

type AppointmentDialogProps = {
  appointment: Appointment
  mode: AppointmentDialogMode
  onClose: () => void
  onModeChange: (mode: AppointmentDialogMode) => void
  onConfirmReschedule: (date: string, time: string) => boolean
  onConfirmCancel: () => void
  onConfirmComplete: (amount: number) => boolean
}

function getStatusClass(status: Appointment['status']): string {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

export function AppointmentDialog({
  appointment,
  mode,
  onClose,
  onModeChange,
  onConfirmReschedule,
  onConfirmCancel,
  onConfirmComplete,
}: AppointmentDialogProps) {
  const [date, setDate] = useState(appointment.date)
  const [time, setTime] = useState(appointment.time)
  const [amount, setAmount] = useState(() => {
    const savedPrice = appointment.amount ?? appointment.servicePriceSnapshot
    return savedPrice === null ? '' : String(savedPrice)
  })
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

  const handleComplete = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const finalAmount = Number(amount)
    if (!amount.trim() || !Number.isFinite(finalAmount) || finalAmount <= 0) {
      setError('Enter an amount greater than $0.')
      return
    }
    if (!onConfirmComplete(finalAmount)) {
      setError('This appointment can no longer be completed.')
    }
  }

  const title = mode === 'details'
    ? 'Appointment details'
    : mode === 'reschedule'
      ? 'Reschedule appointment'
      : mode === 'cancel'
        ? 'Cancel appointment'
        : 'Complete appointment'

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
              {appointment.serviceDurationMinutesSnapshot != null && (
                <div><dt>Duration</dt><dd>{formatDurationMinutes(appointment.serviceDurationMinutesSnapshot)}</dd></div>
              )}
              {appointment.status === 'Completed' && appointment.amount !== null && (
                <div><dt>Amount paid</dt><dd>{formatCurrency(appointment.amount)}</dd></div>
              )}
              {appointment.status !== 'Completed' && appointment.servicePriceSnapshot !== null && (
                <div><dt>Booking price</dt><dd>{formatCurrency(appointment.servicePriceSnapshot)}</dd></div>
              )}
              <div><dt>Staff member</dt><dd>{appointment.staff}</dd></div>
              <div><dt><Phone size={14} /> Phone</dt><dd>{appointment.phone}</dd></div>
              <div><dt><Mail size={14} /> Email</dt><dd>{appointment.email}</dd></div>
              {appointment.notes && <div><dt>Notes</dt><dd>{appointment.notes}</dd></div>}
            </dl>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Close</button>
              {appointment.status !== 'Cancelled' && appointment.status !== 'Completed' && (
                <>
                  <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('reschedule')}>Reschedule</button>
                  <button className="dialog-danger-button" type="button" onClick={() => onModeChange('cancel')}>Cancel appointment</button>
                  {appointment.date <= todayDate && (
                    <button className="dialog-primary-button" type="button" onClick={() => onModeChange('complete')}>Mark completed</button>
                  )}
                </>
              )}
            </footer>
            {appointment.status !== 'Cancelled'
              && appointment.status !== 'Completed'
              && appointment.date > todayDate
              && <p className="cancel-note">This appointment can be completed on or after its scheduled date.</p>}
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

        {mode === 'complete' && (
          <form className="appointment-dialog-form" onSubmit={handleComplete}>
            <p className="dialog-description">
              {appointment.customerId
                ? `Record the final amount for ${appointment.client}’s ${appointment.service}. You can adjust the catalog price for discounts or extra charges.`
                : `Record the final amount for ${appointment.client}’s ${appointment.service}. No customer profile is linked, so the amount will be saved only on this appointment.`}
            </p>
            <label>
              <span>Amount received ($)</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  setError('')
                }}
                placeholder="0.00"
                required
              />
            </label>
            {error && <p className="dialog-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('details')}>Back</button>
              <button className="dialog-primary-button" type="submit">Confirm completion</button>
            </footer>
          </form>
        )}
      </section>
    </div>
  )
}
