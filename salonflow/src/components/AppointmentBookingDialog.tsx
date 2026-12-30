import { CalendarDays, Clock3, UserRoundPlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { getAvailableBookingTimes, validateAppointmentBooking } from '../data/booking'
import type { AppointmentBookingDraft } from '../data/booking'
import {
  formatAppointmentTime,
  formatDurationMinutes,
  formatFullDate,
  todayDate,
} from '../data/dashboard'
import type { Appointment } from '../data/dashboard'
import type { Customer, CustomerDraft } from '../data/customers'
import { getBookableStaffForService } from '../data/team'
import type { StaffMember } from '../data/team'
import type { SalonService } from '../data/dashboard'
import './AppointmentBookingDialog.css'

type AppointmentBookingDialogProps = {
  appointments: Appointment[]
  customers: Customer[]
  services: SalonService[]
  staffMembers: StaffMember[]
  onClose: () => void
  onCreate: (draft: AppointmentBookingDraft) => boolean
}

type CustomerForm = CustomerDraft

const emptyCustomer: CustomerForm = { name: '', email: '', phone: '' }

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

export function AppointmentBookingDialog({
  appointments,
  customers,
  services,
  staffMembers,
  onClose,
  onCreate,
}: AppointmentBookingDialogProps) {
  const [step, setStep] = useState<'details' | 'review'>('details')
  const [customerChoice, setCustomerChoice] = useState('')
  const [newCustomer, setNewCustomer] = useState<CustomerForm>(emptyCustomer)
  const [serviceId, setServiceId] = useState('')
  const [staffId, setStaffId] = useState('')
  const [date, setDate] = useState(todayDate)
  const [time, setTime] = useState('')
  const [price, setPrice] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const activeServices = services.filter((service) => service.status === 'Active')
  const selectedService = activeServices.find((service) => service.id === serviceId)
  const eligibleStaff = selectedService
    ? getBookableStaffForService(staffMembers, selectedService.id, services)
    : []
  const selectedStaff = eligibleStaff.find((staff) => staff.id === staffId)
  const selectedCustomer = customerChoice && customerChoice !== 'new'
    ? customers.find((customer) => customer.id === customerChoice)
    : undefined
  const customerId = selectedCustomer?.id ?? null
  const availableTimes = (
    selectedService && selectedStaff && date
      ? getAvailableBookingTimes(date, selectedService, selectedStaff, appointments, customerId)
      : []
  )
  const bookingDraft: AppointmentBookingDraft = {
    customerId,
    newCustomer: customerChoice === 'new'
      ? {
        name: newCustomer.name.trim(),
        email: newCustomer.email.trim().toLocaleLowerCase(),
        phone: newCustomer.phone.trim(),
      }
      : null,
    serviceId,
    staffId,
    date,
    time,
    price: Number(price),
    notes: notes.trim(),
  }

  const validate = () => validateAppointmentBooking(
    bookingDraft,
    appointments,
    customers,
    services,
    staffMembers,
  )

  const handleReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }
    setError('')
    setStep('review')
  }

  const handleConfirm = () => {
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      setStep('details')
      return
    }
    if (onCreate(bookingDraft)) {
      onClose()
    } else {
      setError('The appointment could not be saved. Review the details and try again.')
    }
  }

  const changeCustomer = (value: string) => {
    setCustomerChoice(value)
    setTime('')
    setError('')
  }

  return (
    <div className="appointment-dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="appointment-dialog booking-dialog" role="dialog" aria-modal="true" aria-labelledby="booking-dialog-title">
        <header className="appointment-dialog-header">
          <div>
            <p className="eyebrow">{step === 'review' ? 'FINAL CHECK' : 'NEW BOOKING'}</p>
            <h2 id="booking-dialog-title">{step === 'review' ? 'Review appointment' : 'New appointment'}</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close booking dialog" autoFocus>
            <X size={17} />
          </button>
        </header>

        {step === 'details' ? (
          <form className="booking-form" onSubmit={handleReview}>
            <div className="booking-form-grid">
              <label className="booking-field booking-field-full">
                <span>Customer</span>
                <select
                  aria-label="Customer"
                  value={customerChoice}
                  onChange={(event) => changeCustomer(event.target.value)}
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option value={customer.id} key={customer.id}>{customer.name} · {customer.email}</option>
                  ))}
                  <option value="new">Add a new customer</option>
                </select>
              </label>

              {customerChoice === 'new' && (
                <div className="booking-new-customer booking-field-full">
                  <p><UserRoundPlus size={14} /> New customer details</p>
                  <label className="booking-field">
                    <span>Full name</span>
                    <input
                      autoComplete="name"
                      value={newCustomer.name}
                      onChange={(event) => {
                        setNewCustomer({ ...newCustomer, name: event.target.value })
                        setError('')
                      }}
                      required
                    />
                  </label>
                  <label className="booking-field">
                    <span>Email address</span>
                    <input
                      type="email"
                      autoComplete="email"
                      value={newCustomer.email}
                      onChange={(event) => {
                        setNewCustomer({ ...newCustomer, email: event.target.value })
                        setError('')
                      }}
                      required
                    />
                  </label>
                  <label className="booking-field booking-field-full">
                    <span>Phone number</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={newCustomer.phone}
                      onChange={(event) => {
                        setNewCustomer({ ...newCustomer, phone: event.target.value })
                        setError('')
                      }}
                      required
                    />
                  </label>
                </div>
              )}

              <label className="booking-field">
                <span>Service</span>
                <select
                  aria-label="Service"
                  value={serviceId}
                  onChange={(event) => {
                    const nextServiceId = event.target.value
                    const nextService = activeServices.find((service) => service.id === nextServiceId)
                    setServiceId(nextServiceId)
                    setStaffId('')
                    setTime('')
                    setPrice(nextService ? String(nextService.price) : '')
                    setError('')
                  }}
                  required
                >
                  <option value="">Select a service</option>
                  {activeServices.map((service) => (
                    <option value={service.id} key={service.id}>{service.name}</option>
                  ))}
                </select>
              </label>
              <label className="booking-field">
                <span>Team member</span>
                <select
                  aria-label="Team member"
                  value={staffId}
                  onChange={(event) => {
                    setStaffId(event.target.value)
                    setTime('')
                    setError('')
                  }}
                  required
                  disabled={!selectedService || eligibleStaff.length === 0}
                >
                  <option value="">{selectedService ? 'Choose assigned staff' : 'Select a service first'}</option>
                  {eligibleStaff.map((staff) => (
                    <option value={staff.id} key={staff.id}>{staff.name}</option>
                  ))}
                </select>
                {selectedService && eligibleStaff.length === 0 && (
                  <small className="booking-field-hint">No active team members are assigned to this service.</small>
                )}
              </label>
              <label className="booking-field">
                <span>Date</span>
                <span className="booking-input-icon">
                  <CalendarDays size={14} aria-hidden="true" />
                  <input
                    aria-label="Appointment date"
                    type="date"
                    value={date}
                    min={todayDate}
                    onChange={(event) => {
                      setDate(event.target.value)
                      setTime('')
                      setError('')
                    }}
                    required
                  />
                </span>
              </label>
              <label className="booking-field">
                <span>Available time</span>
                <span className="booking-input-icon">
                  <Clock3 size={14} aria-hidden="true" />
                  <select
                    aria-label="Available time"
                    value={time}
                    onChange={(event) => {
                      setTime(event.target.value)
                      setError('')
                    }}
                    required
                    disabled={!selectedStaff || availableTimes.length === 0}
                  >
                    <option value="">{selectedStaff && availableTimes.length === 0 ? 'No times available' : 'Choose a time'}</option>
                    {availableTimes.map((slot) => (
                      <option value={slot} key={slot}>{formatAppointmentTime(slot)}</option>
                    ))}
                  </select>
                </span>
                {selectedStaff && availableTimes.length === 0 && (
                  <small className="booking-field-hint">No available times for this date. Try another date or team member.</small>
                )}
              </label>
              <label className="booking-field">
                <span>Booking price (USD)</span>
                <input
                  aria-label="Booking price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={price}
                  onChange={(event) => {
                    setPrice(event.target.value)
                    setError('')
                  }}
                  required
                />
                {selectedService && <small className="booking-field-hint">Service price: {formatCurrency(selectedService.price)}</small>}
              </label>
              <div className="booking-duration">
                <span>Duration</span>
                <strong>{selectedService ? formatDurationMinutes(selectedService.durationMinutes) : 'Select a service'}</strong>
                {selectedService && <small>Based on the selected service</small>}
              </div>
              <label className="booking-field booking-field-full">
                <span>Notes <small>Optional</small></span>
                <textarea
                  aria-label="Appointment notes"
                  value={notes}
                  onChange={(event) => {
                    setNotes(event.target.value)
                    setError('')
                  }}
                  maxLength={500}
                  rows={3}
                  placeholder="Anything the team should know?"
                />
                <small className="booking-field-hint">{notes.length}/500 characters</small>
              </label>
            </div>
            {error && <p className="booking-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions booking-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Cancel</button>
              <button className="dialog-primary-button" type="submit">Review booking</button>
            </footer>
          </form>
        ) : (
          <div className="booking-review">
            <p className="booking-review-intro">Confirm these details before adding this appointment to the schedule.</p>
            <dl className="booking-summary">
              <div><dt>Customer</dt><dd>{selectedCustomer?.name ?? newCustomer.name.trim()}</dd></div>
              <div><dt>Service</dt><dd>{selectedService?.name}</dd></div>
              <div><dt>Team member</dt><dd>{selectedStaff?.name}</dd></div>
              <div><dt>Date &amp; time</dt><dd>{formatFullDate(date)} · {formatAppointmentTime(time)}</dd></div>
              <div><dt>Duration</dt><dd>{selectedService ? formatDurationMinutes(selectedService.durationMinutes) : ''}</dd></div>
              <div><dt>Price</dt><dd>{formatCurrency(Number(price))}</dd></div>
              {notes.trim() && <div className="booking-summary-notes"><dt>Notes</dt><dd>{notes.trim()}</dd></div>}
            </dl>
            {error && <p className="booking-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions booking-actions">
              <button className="dialog-secondary-button" type="button" onClick={() => {
                setError('')
                setStep('details')
              }}>Back to details</button>
              <button className="dialog-primary-button" type="button" onClick={handleConfirm}>Confirm appointment</button>
            </footer>
            <p className="booking-sample-note">Sample data only · This booking stays in browser memory.</p>
          </div>
        )}
      </section>
    </div>
  )
}
