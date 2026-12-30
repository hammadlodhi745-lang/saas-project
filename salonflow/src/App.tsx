import { Link, Route, Routes } from 'react-router-dom'
import { useRef, useState } from 'react'
import { ActivityFeed } from './components/ActivityFeed'
import { AppointmentList } from './components/AppointmentList'
import { DashboardHeader } from './components/DashboardHeader'
import { QuickActions } from './components/QuickActions'
import { RevenueOverview } from './components/RevenueOverview'
import { Sidebar } from './components/Sidebar'
import { StatCard } from './components/StatCard'
import { SalonCurrencyProvider } from './contexts/SalonCurrencyContext'
import { useSalonCurrency } from './contexts/useSalonCurrency'
import { formatCurrency } from './data/formatCurrency'
import {
  BusinessSettingsSection,
  CustomerSection,
  HelpSection,
  ServicesSection,
} from './components/WorkspaceSections'
import { AppointmentsPage } from './pages/AppointmentsPage'
import { CustomersPage } from './pages/CustomersPage'
import { ServicesPage } from './pages/ServicesPage'
import { TeamPage } from './pages/TeamPage'
import { ReportsPage } from './pages/ReportsPage'
import { SettingsPage } from './pages/SettingsPage'
import { validateAppointmentBooking } from './data/booking'
import type { AppointmentBookingDraft } from './data/booking'
import {
  appointments as sampleAppointments,
  getTodayLabel,
  services as sampleServices,
  todayDate,
} from './data/dashboard'
import { formatAppointmentTime } from './data/dashboard'
import type { Appointment, AvatarTone, SalonProfile, SalonService, SalonServiceDraft } from './data/dashboard'
import { getAutomaticCustomerActivity, customers as sampleCustomers } from './data/customers'
import type { Customer, CustomerDraft, CustomerStatusOverride } from './data/customers'
import { getBookableStaffForService, getCurrentTimeKey, getStaffAvatarLabel, getWorkingDay, isStaffAvailableAt, sampleStaffMembers } from './data/team'
import type { StaffMember, StaffMemberDraft } from './data/team'
import { createDefaultSalonSettings, getSalonProfile } from './data/settings'
import type { SalonSettings } from './data/settings'
import './App.css'

type DashboardProps = {
  profile: SalonProfile
  appointments: Appointment[]
  services: SalonService[]
  staffMembers: StaffMember[]
}

function Dashboard({ profile, appointments, services, staffMembers }: DashboardProps) {
  const currency = useSalonCurrency()
  const ownerFirstName = profile.ownerName.trim().split(/\s+/)[0]
  const todayLabel = getTodayLabel()
  const today = getWorkingDay()
  const activeStaff = staffMembers.filter((staff) => staff.status === 'Active')
  const scheduledStaff = activeStaff.filter((staff) => (
    staff.workSchedule.some((shift) => shift.day === today)
  ))
  const activeAppointmentsCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length
  const todayAppointments = appointments.filter((appointment) => (
    appointment.date === todayDate
    && appointment.status !== 'Cancelled'
    && appointment.status !== 'Completed'
  ))
  const uncoveredAppointmentsCount = todayAppointments.filter((appointment) => {
    const service = services.find((item) => item.name === appointment.service)
    const bookableStaff = service
      ? getBookableStaffForService(staffMembers, service.id, services)
      : []
    const assignedStaff = bookableStaff.find((staff) => staff.id === appointment.staffId)
    return !service
      || !assignedStaff
      || !isStaffAvailableAt(assignedStaff, today, appointment.time, service.durationMinutes)
  }).length
  const currentTime = getCurrentTimeKey()
  const nextShiftStart = scheduledStaff
    .flatMap((staff) => staff.workSchedule
      .filter((shift) => shift.day === today && shift.startTime > currentTime)
      .map((shift) => shift.startTime))
    .sort()[0]

  return (
    <div className="app-shell">
      <Sidebar profile={profile} appointmentCount={activeAppointmentsCount} />
      <main className="main-content">
        <DashboardHeader profile={profile} />
        <div className="dashboard-content" id="overview">
          <section className="welcome-row" aria-labelledby="welcome-title">
            <div>
              <p className="eyebrow">{todayLabel}</p>
              <h1 id="welcome-title">Good morning, {ownerFirstName}</h1>
              <p className="welcome-copy">Here’s what’s happening at your salon today.</p>
            </div>
            <QuickActions />
          </section>

          <section className="stats-grid" aria-label="Business overview">
            <StatCard
              label="Appointments this month"
              value="248"
              comparison="8.2%"
              detail="vs. last month"
              icon="calendar"
              tone="violet"
            />
            <StatCard
              label="Total customers"
              value="1,284"
              comparison="6.4%"
              detail="vs. last month"
              icon="users"
              tone="peach"
            />
            <StatCard
              label="Monthly revenue"
              value={formatCurrency(24680, currency)}
              comparison="12.8%"
              detail="vs. last month"
              icon="revenue"
              tone="green"
            />
            <StatCard
              label="Active staff"
              value={String(activeStaff.length)}
              detail={`${scheduledStaff.length} working today`}
              icon="staff"
              tone="blue"
            />
          </section>

          <section className="dashboard-grid dashboard-grid-primary">
            <RevenueOverview />
            <ActivityFeed />
          </section>

          <section className="dashboard-grid dashboard-grid-secondary">
            <AppointmentList appointments={appointments} />
            <aside className="staff-card" id="team">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR PEOPLE</p>
                  <h2>Team today</h2>
                </div>
                <Link to="/team" className="text-link">View team</Link>
              </div>
              <div className="team-summary">
                <div className="avatar-stack" aria-hidden="true">
                  {scheduledStaff.slice(0, 3).map((staff) => (
                    <span className={`team-avatar avatar-${staff.color}`} key={staff.id}>{getStaffAvatarLabel(staff.name)}</span>
                  ))}
                  {scheduledStaff.length > 3 && (
                    <span className="team-avatar avatar-sand">+{scheduledStaff.length - 3}</span>
                  )}
                </div>
                <div>
                  <strong>{scheduledStaff.length} of {activeStaff.length} scheduled today</strong>
                  <p>{nextShiftStart ? `Next shift starts at ${formatAppointmentTime(nextShiftStart)}` : 'No later shifts scheduled today'}</p>
                </div>
              </div>
              <div className={`staff-note${uncoveredAppointmentsCount > 0 ? ' is-warning' : ''}`}>
                <span className="availability-dot" />
                <span>{uncoveredAppointmentsCount === 0
                  ? 'All appointments are covered today'
                  : `${uncoveredAppointmentsCount} appointment${uncoveredAppointmentsCount === 1 ? '' : 's'} need coverage`}</span>
              </div>
            </aside>
          </section>
          <section className="dashboard-grid dashboard-grid-sections">
            <CustomerSection appointments={appointments} />
            <ServicesSection services={services} />
          </section>
          <section className="dashboard-grid dashboard-grid-sections">
            <BusinessSettingsSection profile={profile} />
            <HelpSection />
          </section>
          <footer className="dashboard-footer">SalonFlow <span>·</span> Your business, beautifully in sync.</footer>
        </div>
      </main>
    </div>
  )
}

function App() {
  const [salonSettings, setSalonSettings] = useState<SalonSettings>(createDefaultSalonSettings)
  const [appointmentRecords, setAppointmentRecords] = useState<Appointment[]>(sampleAppointments)
  const [serviceRecords, setServiceRecords] = useState<SalonService[]>(sampleServices)
  const [customerRecords, setCustomerRecords] = useState<Customer[]>(sampleCustomers)
  const [staffRecords, setStaffRecords] = useState<StaffMember[]>(sampleStaffMembers)
  const profile = getSalonProfile(salonSettings)
  const activeAppointmentsCount = appointmentRecords.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length
  const completedAppointmentIds = useRef(new Set<string>())
  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    setAppointmentRecords((currentAppointments) => currentAppointments.map((appointment) => (
      appointment.id === id ? { ...appointment, ...updates } : appointment
    )))
  }
  const completeAppointment = (id: string, amount: number): boolean => {
    const appointment = appointmentRecords.find((record) => record.id === id)
    if (
      !appointment
      || appointment.status === 'Cancelled'
      || appointment.status === 'Completed'
      || appointment.date > todayDate
      || !Number.isFinite(amount)
      || amount <= 0
      || completedAppointmentIds.current.has(id)
    ) {
      return false
    }

    completedAppointmentIds.current.add(id)
    updateAppointment(id, { status: 'Completed', amount })

    if (appointment.customerId) {
      const historyEntryId = `appointment-${appointment.id}`
      setCustomerRecords((currentCustomers) => currentCustomers.map((customer) => {
        if (
          customer.id !== appointment.customerId
          || customer.history.some((visit) => visit.id === historyEntryId)
        ) {
          return customer
        }
        return {
          ...customer,
          history: [
            ...customer.history,
            {
              id: historyEntryId,
              date: appointment.date,
              service: appointment.service,
              staff: appointment.staff,
              amount,
              status: 'Completed',
            },
          ],
        }
      }))
    }

    return true
  }
  const addCustomer = (draft: CustomerDraft) => {
    const colors = ['lilac', 'rose', 'sage', 'sand'] as const
    setCustomerRecords((currentCustomers) => [
      {
        ...draft,
        id: crypto.randomUUID(),
        color: colors[currentCustomers.length % colors.length],
        joinedAt: todayDate,
        history: [],
      },
      ...currentCustomers,
    ])
  }
  const updateCustomer = (customerId: string, draft: CustomerDraft) => {
    setCustomerRecords((currentCustomers) => currentCustomers.map((customer) => (
      customer.id === customerId ? { ...customer, ...draft } : customer
    )))
    setAppointmentRecords((currentAppointments) => currentAppointments.map((appointment) => (
      appointment.customerId === customerId
        ? { ...appointment, client: draft.name, email: draft.email, phone: draft.phone }
        : appointment
    )))
  }
  const updateCustomerStatus = (customerId: string, statusOverride: CustomerStatusOverride | null) => {
    setCustomerRecords((currentCustomers) => currentCustomers.map((customer) => {
      if (customer.id !== customerId) return customer
      if (statusOverride !== null && getAutomaticCustomerActivity(customer) === 'New') return customer
      return { ...customer, statusOverride: statusOverride ?? undefined }
    }))
  }
  const deleteCustomer = (customerId: string) => {
    setCustomerRecords((currentCustomers) => currentCustomers.filter((customer) => customer.id !== customerId))
    setAppointmentRecords((currentAppointments) => currentAppointments.map((appointment) => (
      appointment.customerId === customerId ? { ...appointment, customerId: null } : appointment
    )))
  }
  const addService = (draft: SalonServiceDraft) => {
    setServiceRecords((currentServices) => [
      { ...draft, id: crypto.randomUUID() },
      ...currentServices,
    ])
  }
  const updateService = (serviceId: string, draft: SalonServiceDraft) => {
    setServiceRecords((currentServices) => currentServices.map((service) => (
      service.id === serviceId ? { ...service, ...draft } : service
    )))
  }
  const deleteService = (serviceId: string) => {
    setServiceRecords((currentServices) => currentServices.filter((service) => service.id !== serviceId))
  }
  const addStaff = (draft: StaffMemberDraft) => {
    const colors: AvatarTone[] = ['lilac', 'rose', 'sage', 'sand']
    setStaffRecords((currentStaff) => [
      { ...draft, id: crypto.randomUUID(), color: colors[currentStaff.length % colors.length] },
      ...currentStaff,
    ])
  }
  const updateStaff = (staffId: string, draft: StaffMemberDraft) => {
    setStaffRecords((currentStaff) => currentStaff.map((staff) => (
      staff.id === staffId ? { ...staff, ...draft } : staff
    )))
  }
  const deleteStaff = (staffId: string) => {
    setStaffRecords((currentStaff) => currentStaff.filter((staff) => staff.id !== staffId))
  }
  const createAppointment = (draft: AppointmentBookingDraft): boolean => {
    const validationError = validateAppointmentBooking(
      draft,
      appointmentRecords,
      customerRecords,
      serviceRecords,
      staffRecords,
    )
    if (validationError) return false

    const service = serviceRecords.find((item) => item.id === draft.serviceId)
    const staff = staffRecords.find((item) => item.id === draft.staffId)
    if (!service || !staff) return false

    let customer: Customer | undefined
    if (draft.customerId) {
      customer = customerRecords.find((item) => item.id === draft.customerId)
      if (!customer) return false
    } else if (draft.newCustomer) {
      const colors = ['lilac', 'rose', 'sage', 'sand'] as const
      customer = {
        name: draft.newCustomer.name.trim(),
        email: draft.newCustomer.email.trim().toLocaleLowerCase(),
        phone: draft.newCustomer.phone.trim(),
        id: crypto.randomUUID(),
        color: colors[customerRecords.length % colors.length],
        joinedAt: todayDate,
        history: [],
      }
    } else {
      return false
    }
    if (!customer) return false

    const appointment: Appointment = {
      id: crypto.randomUUID(),
      customerId: customer.id,
      date: draft.date,
      time: draft.time,
      client: customer.name,
      phone: customer.phone,
      email: customer.email,
      service: service.name,
      serviceId: service.id,
      servicePriceSnapshot: Math.round(draft.price * 100) / 100,
      serviceDurationMinutesSnapshot: service.durationMinutes,
      staffId: staff.id,
      staff: staff.name,
      status: 'Confirmed',
      amount: null,
      color: customer.color,
      ...(draft.notes ? { notes: draft.notes } : {}),
    }

    if (!draft.customerId) setCustomerRecords((currentCustomers) => [customer, ...currentCustomers])
    setAppointmentRecords((currentAppointments) => [appointment, ...currentAppointments])
    return true
  }

  return (
    <SalonCurrencyProvider value={salonSettings.businessProfile.currency}>
      <Routes>
      <Route path="/" element={<Dashboard profile={profile} appointments={appointmentRecords} services={serviceRecords} staffMembers={staffRecords} />} />
      <Route
        path="/appointments"
        element={(
          <AppointmentsPage
            profile={profile}
            appointments={appointmentRecords}
            customers={customerRecords}
            services={serviceRecords}
            staffMembers={staffRecords}
            onCreateAppointment={createAppointment}
            onReschedule={(id, date, time) => {
              const appointment = appointmentRecords.find((record) => record.id === id)
              if (appointment && appointment.status !== 'Cancelled' && appointment.status !== 'Completed') {
                updateAppointment(id, { date, time })
              }
            }}
            onCancel={(id) => {
              const appointment = appointmentRecords.find((record) => record.id === id)
              if (appointment && appointment.status !== 'Cancelled' && appointment.status !== 'Completed') {
                updateAppointment(id, { status: 'Cancelled' })
              }
            }}
            onComplete={completeAppointment}
          />
        )}
      />
      <Route
        path="/customers"
        element={(
          <CustomersPage
            profile={profile}
            customers={customerRecords}
            appointments={appointmentRecords}
            onAddCustomer={addCustomer}
            onUpdateCustomer={updateCustomer}
            onUpdateStatus={updateCustomerStatus}
            onDeleteCustomer={deleteCustomer}
          />
        )}
      />
      <Route
        path="/services"
        element={(
          <ServicesPage
            profile={profile}
            services={serviceRecords}
            appointments={appointmentRecords}
            onAddService={addService}
            onUpdateService={updateService}
            onDeleteService={deleteService}
          />
        )}
      />
      <Route
        path="/team"
        element={(
          <TeamPage
            profile={profile}
            staffMembers={staffRecords}
            appointments={appointmentRecords}
            services={serviceRecords}
            onAddStaff={addStaff}
            onUpdateStaff={updateStaff}
            onDeleteStaff={deleteStaff}
          />
        )}
      />
      <Route
        path="/reports"
        element={(
          <ReportsPage
            profile={profile}
            appointments={appointmentRecords}
            customers={customerRecords}
            services={serviceRecords}
            staffMembers={staffRecords}
          />
        )}
      />
      <Route
        path="/settings"
        element={(
          <SettingsPage
            settings={salonSettings}
            profile={profile}
            appointmentCount={activeAppointmentsCount}
            onSave={setSalonSettings}
          />
        )}
      />
      <Route path="*" element={<Dashboard profile={profile} appointments={appointmentRecords} services={serviceRecords} staffMembers={staffRecords} />} />
      </Routes>
    </SalonCurrencyProvider>
  )
}

export default App
