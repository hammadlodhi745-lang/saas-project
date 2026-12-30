import { CalendarDays, Clock3, Mail, Phone, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { EmptyState } from './EmptyState'
import { CustomerStatusControl } from './CustomerStatusControl'
import {
  formatAppointmentDate,
  formatAppointmentTime,
  formatFullDate,
  getInitials,
  todayDate,
} from '../data/dashboard'
import type { Appointment } from '../data/dashboard'
import { getCustomerActivity, getCustomerMetrics } from '../data/customers'
import type { Customer, CustomerDraft, CustomerStatusOverride } from '../data/customers'
import './CustomerDialog.css'

export type CustomerDialogMode = 'details' | 'add' | 'edit' | 'delete'

type CustomerDialogProps = {
  customer: Customer | null
  customers: Customer[]
  appointments: Appointment[]
  mode: CustomerDialogMode
  onClose: () => void
  onModeChange: (mode: CustomerDialogMode) => void
  onSave: (draft: CustomerDraft) => void
  onUpdateStatus: (customerId: string, statusOverride: CustomerStatusOverride | null) => void
  onDelete: () => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

export function CustomerDialog({
  customer,
  customers,
  appointments,
  mode,
  onClose,
  onModeChange,
  onSave,
  onUpdateStatus,
  onDelete,
}: CustomerDialogProps) {
  const [form, setForm] = useState<CustomerDraft>(() => ({
    name: customer?.name ?? '',
    email: customer?.email ?? '',
    phone: customer?.phone ?? '',
  }))
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const customerAppointments = customer
    ? appointments
      .filter((appointment) => (
        appointment.customerId === customer.id
        && appointment.status !== 'Cancelled'
        && appointment.status !== 'Completed'
        && appointment.date >= todayDate
      ))
      .sort((first, second) => first.date.localeCompare(second.date) || first.time.localeCompare(second.time))
    : []
  const metrics = customer ? getCustomerMetrics(customer) : null
  const activity = customer ? getCustomerActivity(customer) : null

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedName = form.name.trim()
    const normalizedEmail = form.email.trim().toLocaleLowerCase()
    const normalizedPhone = form.phone.trim()

    if (!normalizedName) {
      setError('Enter the customer’s name.')
      return
    }
    const phoneDigits = normalizedPhone.replace(/\D/g, '')
    if (!/^[+0-9(). -]+$/.test(normalizedPhone) || phoneDigits.length < 7) {
      setError('Enter a valid phone number.')
      return
    }
    const duplicateEmail = customers.some((existing) => (
      existing.id !== customer?.id && existing.email.toLocaleLowerCase() === normalizedEmail
    ))
    if (duplicateEmail) {
      setError('A customer with this email address already exists.')
      return
    }

    onSave({ name: normalizedName, email: normalizedEmail, phone: normalizedPhone })
  }

  const title = mode === 'add'
    ? 'Add customer'
    : mode === 'edit'
      ? 'Edit customer'
      : mode === 'delete'
        ? 'Delete customer'
        : 'Customer profile'

  return (
    <div className="appointment-dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="appointment-dialog customer-dialog" role="dialog" aria-modal="true" aria-labelledby="customer-dialog-title">
        <header className="appointment-dialog-header">
          <div>
            <p className="eyebrow">CUSTOMER MANAGEMENT</p>
            <h2 id="customer-dialog-title">{title}</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog" autoFocus>
            <X size={17} />
          </button>
        </header>

        {(mode === 'add' || mode === 'edit') && (
          <form className="customer-form" onSubmit={handleSave}>
            <p className="dialog-description">
              {mode === 'add'
                ? 'Add contact details to your local customer list.'
                : 'Update this customer’s contact information.'}
            </p>
            <label>
              <span>Full name</span>
              <input
                autoComplete="name"
                value={form.name}
                onChange={(event) => {
                  setForm({ ...form, name: event.target.value })
                  setError('')
                }}
                placeholder="e.g. Avery Johnson"
                required
              />
            </label>
            <label>
              <span>Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) => {
                  setForm({ ...form, email: event.target.value })
                  setError('')
                }}
                placeholder="avery@example.com"
                required
              />
            </label>
            <label>
              <span>Phone number</span>
              <input
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => {
                  setForm({ ...form, phone: event.target.value })
                  setError('')
                }}
                placeholder="+1 (212) 555-0100"
                required
              />
            </label>
            {error && <p className="dialog-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Cancel</button>
              <button className="dialog-primary-button" type="submit">{mode === 'add' ? 'Add customer' : 'Save changes'}</button>
            </footer>
          </form>
        )}

        {mode === 'details' && customer && metrics && activity && (
          <div className="customer-profile-content">
            <div className="customer-profile-identity">
              <span className={`customer-avatar customer-avatar-${customer.color}`} aria-hidden="true">{getInitials(customer.name)}</span>
              <div>
                <h3>{customer.name}</h3>
                <span className={`customer-activity-badge activity-${activity.toLowerCase()}`}>{activity}</span>
              </div>
            </div>
            <CustomerStatusControl customer={customer} onUpdateStatus={onUpdateStatus} />
            <div className="customer-profile-contact">
              <span><Mail size={14} />{customer.email}</span>
              <span><Phone size={14} />{customer.phone}</span>
              <span><UserRound size={14} />Customer since {formatFullDate(customer.joinedAt)}</span>
            </div>
            <div className="customer-metric-grid">
              <article><span>Total visits</span><strong>{metrics.totalVisits}</strong></article>
              <article><span>Total spend</span><strong>{formatCurrency(metrics.totalSpend)}</strong></article>
              <article><span>Last visit</span><strong>{metrics.lastVisit}</strong></article>
            </div>
            <section className="customer-history-section" aria-labelledby="customer-history-title">
              <div className="customer-dialog-section-heading">
                <h3 id="customer-history-title">Appointment history</h3>
                <span>{metrics.totalVisits} completed</span>
              </div>
              {customer.history.length === 0 ? (
                <EmptyState icon={CalendarDays} title="No visit history yet" description="Completed visits will appear here." />
              ) : (
                <ul className="customer-history-list">
                  {[...customer.history]
                    .sort((first, second) => second.date.localeCompare(first.date))
                    .map((visit) => (
                      <li key={visit.id}>
                        <span className="history-date">{formatFullDate(visit.date)}</span>
                        <span className="history-service"><strong>{visit.service}</strong><small>{visit.staff}</small></span>
                        <span className="history-amount">{formatCurrency(visit.amount)}</span>
                      </li>
                    ))}
                </ul>
              )}
            </section>
            <section className="customer-history-section" aria-labelledby="customer-upcoming-title">
              <div className="customer-dialog-section-heading">
                <h3 id="customer-upcoming-title">Upcoming appointments</h3>
                <span>{customerAppointments.length} scheduled</span>
              </div>
              {customerAppointments.length === 0 ? (
                <EmptyState icon={Clock3} title="Nothing scheduled" description="Future bookings will appear here." />
              ) : (
                <ul className="customer-history-list">
                  {customerAppointments.map((appointment) => (
                    <li key={appointment.id}>
                      <span className="history-date">{formatAppointmentDate(appointment.date)}</span>
                      <span className="history-service">
                        <strong>{appointment.service}</strong>
                        <small>{formatAppointmentTime(appointment.time)} · {appointment.staff}</small>
                      </span>
                      <span className="upcoming-status">{appointment.status}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Close</button>
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('edit')}>Edit profile</button>
              <button className="dialog-danger-button" type="button" onClick={() => onModeChange('delete')}>Delete customer</button>
            </footer>
          </div>
        )}

        {mode === 'delete' && customer && (
          <div className="customer-delete-confirmation">
            <p className="dialog-description">
              Delete <strong>{customer.name}</strong> and their customer profile? Their appointment records will remain in the schedule with saved contact details.
            </p>
            <p className="cancel-note">This cannot be undone. Their visit and spending history will also be removed.</p>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={() => onModeChange('details')}>Keep customer</button>
              <button className="dialog-danger-button" type="button" onClick={onDelete}>Confirm deletion</button>
            </footer>
          </div>
        )}
      </section>
    </div>
  )
}
