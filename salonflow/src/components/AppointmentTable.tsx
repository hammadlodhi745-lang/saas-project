import { ArrowUpRight } from 'lucide-react'
import type { Appointment } from '../data/dashboard'
import { formatAppointmentDate, formatAppointmentTime, formatDurationMinutes, getInitials } from '../data/dashboard'
import { formatCurrency } from '../data/formatCurrency'
import { useSalonCurrency } from '../contexts/useSalonCurrency'
import './AppointmentTable.css'

type AppointmentTableProps = {
  appointments: Appointment[]
  onSelect: (appointment: Appointment) => void
}

function getStatusClass(status: Appointment['status']): string {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
}

function AppointmentPrice({ appointment, currency }: { appointment: Appointment; currency: ReturnType<typeof useSalonCurrency> }) {
  const price = appointment.amount ?? appointment.servicePriceSnapshot
  if (price === null) return null
  return (
    <small className="management-price">
      {formatCurrency(price, currency)}
      {appointment.serviceDurationMinutesSnapshot != null
        && ` · ${formatDurationMinutes(appointment.serviceDurationMinutesSnapshot)}`}
    </small>
  )
}

export function AppointmentTable({ appointments, onSelect }: AppointmentTableProps) {
  const currency = useSalonCurrency()
  return (
    <div className="appointment-table-responsive">
      <table className="management-table">
        <thead>
          <tr>
            <th scope="col">DATE &amp; TIME</th>
            <th scope="col">CUSTOMER</th>
            <th scope="col">SERVICE</th>
            <th scope="col">STAFF</th>
            <th scope="col">STATUS</th>
            <th scope="col" aria-label="Details" />
          </tr>
        </thead>
        <tbody>
          {appointments.map((appointment) => (
            <tr key={appointment.id}>
              <td>
                <span className="management-date">{formatAppointmentDate(appointment.date, true)}</span>
                <span className="management-time">{formatAppointmentTime(appointment.time)}</span>
              </td>
              <td>
                <span className="management-customer">
                  <span className={`customer-avatar customer-avatar-${appointment.color}`} aria-hidden="true">{getInitials(appointment.client)}</span>
                  <span>{appointment.client}</span>
                </span>
              </td>
              <td className="management-muted">
                {appointment.service}
                <AppointmentPrice appointment={appointment} currency={currency} />
              </td>
              <td className="management-muted">{appointment.staff}</td>
              <td><span className={`status-pill ${getStatusClass(appointment.status)}`}>{appointment.status}</span></td>
              <td><button className="appointment-detail-link" type="button" onClick={() => onSelect(appointment)}>Details <ArrowUpRight size={13} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="appointment-cards">
        {appointments.map((appointment) => (
          <article className="appointment-card" key={appointment.id}>
            <div className="appointment-card-top">
              <div>
                <strong>{formatAppointmentDate(appointment.date, true)}</strong>
                <span>{formatAppointmentTime(appointment.time)}</span>
              </div>
              <span className={`status-pill ${getStatusClass(appointment.status)}`}>{appointment.status}</span>
            </div>
            <div className="appointment-card-customer">
              <span className={`customer-avatar customer-avatar-${appointment.color}`} aria-hidden="true">{getInitials(appointment.client)}</span>
              <strong>{appointment.client}</strong>
            </div>
            <div className="appointment-card-meta">
              <span>
                {appointment.service}
                <AppointmentPrice appointment={appointment} currency={currency} />
              </span>
              <span>{appointment.staff}</span>
            </div>
            <button className="appointment-card-details" type="button" onClick={() => onSelect(appointment)}>View details <ArrowUpRight size={13} /></button>
          </article>
        ))}
      </div>
    </div>
  )
}
