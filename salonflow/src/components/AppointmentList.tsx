import { CalendarDays, MoreHorizontal } from 'lucide-react'
import { getInitials, getTodayLabel, formatAppointmentTime, todayDate } from '../data/dashboard'
import type { Appointment } from '../data/dashboard'
import { EmptyState } from './EmptyState'
import './AppointmentList.css'

type AppointmentListProps = {
  appointments: Appointment[]
}

function getStatusClass(status: Appointment['status']): string {
  return `status-${status.toLowerCase().replace(/\s+/g, '-')}`
}

export function AppointmentList({ appointments: allAppointments }: AppointmentListProps) {
  const appointments = allAppointments.filter(
    (appointment) => (
      appointment.date === todayDate
      && appointment.status !== 'Cancelled'
      && appointment.status !== 'Completed'
    ),
  )

  return (
    <section className="panel appointment-panel" id="appointments" aria-labelledby="appointments-title">
      <div className="section-heading appointment-heading">
        <div>
          <p className="eyebrow">{getTodayLabel()}</p>
          <h2 id="appointments-title">Upcoming appointments <span className="appointment-count">{appointments.length}</span></h2>
        </div>
        <a className="text-link" href="#appointments">View schedule</a>
      </div>
      {appointments.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No upcoming appointments" description="Your schedule is clear for today." />
      ) : (
        <>
          <div className="appointment-table-wrap">
            <table className="appointment-table">
              <thead>
                <tr><th scope="col">TIME</th><th scope="col">CUSTOMER</th><th scope="col">SERVICE</th><th scope="col">STAFF</th><th scope="col">STATUS</th><th scope="col" aria-label="More options" /></tr>
              </thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={`${appointment.time}-${appointment.client}`}>
                    <td className="appointment-time">{formatAppointmentTime(appointment.time)}</td>
                    <td>
                      <div className="customer-cell">
                        <span className={`customer-avatar customer-avatar-${appointment.color}`} aria-hidden="true">{getInitials(appointment.client)}</span>
                        <span>{appointment.client}</span>
                      </div>
                    </td>
                    <td className="service-cell">{appointment.service}</td>
                    <td className="staff-cell">{appointment.staff}</td>
                    <td><span className={`status-pill ${getStatusClass(appointment.status)}`}>{appointment.status}</span></td>
                    <td><button className="row-menu" type="button" aria-label={`More options for ${appointment.client}`}><MoreHorizontal size={16} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="appointments-mobile">
            {appointments.map((appointment) => (
              <article className="mobile-appointment" key={`mobile-${appointment.client}`}>
                <div className="mobile-appointment-top">
                  <span className="appointment-time">{formatAppointmentTime(appointment.time)}</span>
                  <span className={`status-pill ${getStatusClass(appointment.status)}`}>{appointment.status}</span>
                </div>
                <div className="customer-cell">
                  <span className={`customer-avatar customer-avatar-${appointment.color}`} aria-hidden="true">{getInitials(appointment.client)}</span>
                  <span><strong>{appointment.client}</strong><small>{appointment.service} · {appointment.staff}</small></span>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
