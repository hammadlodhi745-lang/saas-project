import { ArrowUpRight, CalendarDays, CircleHelp, Clock3, Scissors, Settings2, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatAppointmentTime, formatDurationMinutes, getActiveServices, getInitials, todayDate } from '../data/dashboard'
import type { Appointment, SalonProfile, SalonService } from '../data/dashboard'
import { formatCurrency } from '../data/formatCurrency'
import { useSalonCurrency } from '../contexts/useSalonCurrency'
import { EmptyState } from './EmptyState'
import './WorkspaceSections.css'

type CustomerSectionProps = {
  appointments: Appointment[]
}

export function CustomerSection({ appointments }: CustomerSectionProps) {
  const todaysAppointments = appointments.filter(
    (appointment) => (
      appointment.date === todayDate
      && appointment.status !== 'Cancelled'
      && appointment.status !== 'Completed'
    ),
  )

  return (
    <section className="panel workspace-panel" id="customers" aria-labelledby="customers-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">TODAY'S VISITS</p>
          <h2 id="customers-title">Customers</h2>
        </div>
        <a className="text-link" href="#appointments">View schedule</a>
      </div>
      {todaysAppointments.length === 0 ? (
        <EmptyState icon={UsersRound} title="No customers scheduled" description="Customers with appointments will appear here." />
      ) : (
        <ul className="workspace-list">
          {todaysAppointments.map((appointment) => (
            <li className="workspace-list-item" key={appointment.id}>
              <span className={`customer-avatar customer-avatar-${appointment.color}`} aria-hidden="true">{getInitials(appointment.client)}</span>
              <span className="workspace-item-copy">
                <strong>{appointment.client}</strong>
                <small>{appointment.service}</small>
              </span>
              <time>{formatAppointmentTime(appointment.time)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

type ServicesSectionProps = {
  services: SalonService[]
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const currency = useSalonCurrency()
  const activeServices = getActiveServices(services)
  return (
    <section className="panel workspace-panel" id="services" aria-labelledby="services-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SALON MENU</p>
          <h2 id="services-title">Popular services</h2>
        </div>
        <Link className="text-link" to="/services">Manage menu</Link>
      </div>
      {activeServices.length === 0 ? (
        <EmptyState icon={Scissors} title="No active services" description="Active services will appear here." />
      ) : (
        <ul className="workspace-list">
          {activeServices.map((service) => (
            <li className="workspace-list-item service-list-item" key={service.id}>
              <span className="service-name">{service.name}</span>
              <span className="service-duration"><Clock3 size={12} />{formatDurationMinutes(service.durationMinutes)}</span>
              <strong className="service-price">{formatCurrency(service.price, currency)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function BusinessSettingsSection({ profile }: { profile: SalonProfile }) {
  return (
    <section className="panel workspace-panel" id="settings" aria-labelledby="settings-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">SALON DETAILS</p>
          <h2 id="settings-title">Business profile</h2>
        </div>
        <Settings2 size={17} className="workspace-heading-icon" />
      </div>
      <dl className="profile-details">
        <div><dt>Salon</dt><dd>{profile.salonName}</dd></div>
        <div><dt>Location</dt><dd>{profile.location}</dd></div>
        <div><dt>Owner</dt><dd>{profile.ownerName}</dd></div>
      </dl>
      <Link className="text-link settings-summary-link" to="/settings">Configure business profile</Link>
    </section>
  )
}

export function HelpSection() {
  return (
    <section className="panel workspace-panel help-panel" id="help" aria-labelledby="help-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">QUICK GUIDE</p>
          <h2 id="help-title">Help center</h2>
        </div>
        <CircleHelp size={17} className="workspace-heading-icon" />
      </div>
      <p className="help-description">Jump to a section of your salon workspace.</p>
      <div className="help-shortcuts">
        <a href="#appointments"><CalendarDays size={14} /> Appointments <ArrowUpRight size={12} /></a>
        <a href="#customers"><UsersRound size={14} /> Customers <ArrowUpRight size={12} /></a>
        <a href="#services"><Scissors size={14} /> Services <ArrowUpRight size={12} /></a>
      </div>
    </section>
  )
}
