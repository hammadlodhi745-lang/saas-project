import { CalendarDays, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AppointmentBookingDialog } from '../components/AppointmentBookingDialog'
import { AppointmentDialog } from '../components/AppointmentDialog'
import type { AppointmentDialogMode } from '../components/AppointmentDialog'
import { AppointmentFilters } from '../components/AppointmentFilters'
import { AppointmentTable } from '../components/AppointmentTable'
import { DashboardHeader } from '../components/DashboardHeader'
import { EmptyState } from '../components/EmptyState'
import { Sidebar } from '../components/Sidebar'
import { todayDate } from '../data/dashboard'
import type { Appointment, AppointmentStatus, SalonProfile, SalonService } from '../data/dashboard'
import type { Customer } from '../data/customers'
import type { AppointmentBookingDraft } from '../data/booking'
import type { StaffMember } from '../data/team'
import './AppointmentsPage.css'

type AppointmentsPageProps = {
  profile: SalonProfile
  appointments: Appointment[]
  customers: Customer[]
  services: SalonService[]
  staffMembers: StaffMember[]
  onCreateAppointment: (draft: AppointmentBookingDraft) => boolean
  onReschedule: (id: string, date: string, time: string) => void
  onCancel: (id: string) => void
  onComplete: (id: string, amount: number) => boolean
}

type ActiveDialog = {
  appointmentId: string
  mode: AppointmentDialogMode
} | null

export function AppointmentsPage({
  profile,
  appointments,
  customers,
  services,
  staffMembers,
  onCreateAppointment,
  onReschedule,
  onCancel,
  onComplete,
}: AppointmentsPageProps) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<AppointmentStatus | 'all'>('all')
  const [date, setDate] = useState('')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)
  const [isBookingOpen, setIsBookingOpen] = useState(false)

  const filteredAppointments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return appointments
      .filter((appointment) => {
        const matchesCustomer = appointment.client.toLocaleLowerCase().includes(query)
        const matchesStatus = status === 'all' || appointment.status === status
        const matchesDate = date.length === 0 || appointment.date === date
        return matchesCustomer && matchesStatus && matchesDate
      })
      .sort((first, second) => (
        first.date.localeCompare(second.date) || first.time.localeCompare(second.time)
      ))
  }, [appointments, date, search, status])

  const activeAppointmentsCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length
  const selectedAppointment = activeDialog
    ? appointments.find((appointment) => appointment.id === activeDialog.appointmentId)
    : undefined
  const hasFilters = search.length > 0 || status !== 'all' || date.length > 0

  const clearFilters = () => {
    setSearch('')
    setStatus('all')
    setDate('')
  }

  const confirmReschedule = (nextDate: string, nextTime: string): boolean => {
    const requestedTime = new Date(`${nextDate}T${nextTime}`)
    if (
      !nextDate
      || !nextTime
      || Number.isNaN(requestedTime.getTime())
      || requestedTime <= new Date()
      || !activeDialog
      || !selectedAppointment
      || selectedAppointment.status === 'Cancelled'
      || selectedAppointment.status === 'Completed'
    ) {
      return false
    }

    onReschedule(activeDialog.appointmentId, nextDate, nextTime)
    setActiveDialog(null)
    return true
  }

  const confirmCancel = () => {
    if (
      !activeDialog
      || !selectedAppointment
      || selectedAppointment.status === 'Cancelled'
      || selectedAppointment.status === 'Completed'
    ) return
    onCancel(activeDialog.appointmentId)
    setActiveDialog(null)
  }

  const confirmComplete = (amount: number): boolean => {
    if (
      !activeDialog
      || !selectedAppointment
      || selectedAppointment.status === 'Cancelled'
      || selectedAppointment.status === 'Completed'
      || selectedAppointment.date > todayDate
      || !onComplete(activeDialog.appointmentId, amount)
    ) {
      return false
    }
    setActiveDialog(null)
    return true
  }

  return (
    <div className="app-shell">
      <Sidebar profile={profile} appointmentCount={activeAppointmentsCount} />
      <main className="main-content">
        <DashboardHeader profile={profile} pageTitle="Appointments" />
        <div className="dashboard-content appointments-page-content">
          <section className="appointments-page-heading" aria-labelledby="appointments-page-title">
            <div>
              <p className="eyebrow">SALON SCHEDULE</p>
              <h1 id="appointments-page-title">Appointments</h1>
              <p className="welcome-copy">Review bookings, customer details, and appointment status.</p>
            </div>
            <div className="appointments-heading-actions">
              <span className="appointments-total">{activeAppointmentsCount} active</span>
              <button className="quick-action-primary add-appointment-button" type="button" onClick={() => setIsBookingOpen(true)}>
                <Plus size={15} /> New appointment
              </button>
            </div>
          </section>

          <AppointmentFilters
            search={search}
            status={status}
            date={date}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onDateChange={setDate}
            onClear={clearFilters}
          />

          <section className="panel appointment-management-panel" aria-label="Appointment results">
            <div className="appointment-results-heading">
              <strong>{filteredAppointments.length} {filteredAppointments.length === 1 ? 'appointment' : 'appointments'}</strong>
              <span>{hasFilters ? 'Matching your filters' : 'All appointment records'}</span>
            </div>
            {filteredAppointments.length > 0 ? (
              <AppointmentTable
                appointments={filteredAppointments}
                onSelect={(appointment) => setActiveDialog({ appointmentId: appointment.id, mode: 'details' })}
              />
            ) : (
              <div className="appointment-empty-result">
                <EmptyState
                  icon={appointments.length === 0 ? CalendarDays : Search}
                  title={appointments.length === 0 ? 'No appointments yet' : 'No appointments found'}
                  description={appointments.length === 0
                    ? 'Scheduled appointments will appear here.'
                    : 'Try changing your search or filters.'}
                />
                {hasFilters && <button className="clear-empty-filters" type="button" onClick={clearFilters}>Clear filters</button>}
              </div>
            )}
          </section>
          <p className="appointments-session-note">Changes are local to this page and reset when you refresh.</p>
        </div>
      </main>
      {selectedAppointment && activeDialog && (
        <AppointmentDialog
          key={`${selectedAppointment.id}-${activeDialog.mode}`}
          appointment={selectedAppointment}
          mode={activeDialog.mode}
          onClose={() => setActiveDialog(null)}
          onModeChange={(mode) => setActiveDialog({ ...activeDialog, mode })}
          onConfirmReschedule={confirmReschedule}
          onConfirmCancel={confirmCancel}
          onConfirmComplete={confirmComplete}
        />
      )}
      {isBookingOpen && (
        <AppointmentBookingDialog
          appointments={appointments}
          customers={customers}
          services={services}
          staffMembers={staffMembers}
          onClose={() => setIsBookingOpen(false)}
          onCreate={onCreateAppointment}
        />
      )}
    </div>
  )
}
