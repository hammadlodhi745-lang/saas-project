import { Route, Routes } from 'react-router-dom'
import { useRef, useState } from 'react'
import { ActivityFeed } from './components/ActivityFeed'
import { AppointmentList } from './components/AppointmentList'
import { DashboardHeader } from './components/DashboardHeader'
import { QuickActions } from './components/QuickActions'
import { RevenueOverview } from './components/RevenueOverview'
import { Sidebar } from './components/Sidebar'
import { StatCard } from './components/StatCard'
import {
  BusinessSettingsSection,
  CustomerSection,
  HelpSection,
  ServicesSection,
} from './components/WorkspaceSections'
import { AppointmentsPage } from './pages/AppointmentsPage'
import { CustomersPage } from './pages/CustomersPage'
import { ServicesPage } from './pages/ServicesPage'
import {
  appointments as sampleAppointments,
  getInitials,
  getTodayLabel,
  salonProfile,
  services as sampleServices,
  staffOverview,
  todayDate,
} from './data/dashboard'
import type { Appointment, SalonService, SalonServiceDraft } from './data/dashboard'
import { getAutomaticCustomerActivity, customers as sampleCustomers } from './data/customers'
import type { Customer, CustomerDraft, CustomerStatusOverride } from './data/customers'
import './App.css'

type DashboardProps = {
  appointments: Appointment[]
  services: SalonService[]
}

function Dashboard({ appointments, services }: DashboardProps) {
  const ownerFirstName = salonProfile.ownerName.trim().split(/\s+/)[0]
  const todayLabel = getTodayLabel()
  const activeAppointmentsCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length

  return (
    <div className="app-shell">
      <Sidebar profile={salonProfile} appointmentCount={activeAppointmentsCount} />
      <main className="main-content">
        <DashboardHeader profile={salonProfile} />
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
              value="$24,680"
              comparison="12.8%"
              detail="vs. last month"
              icon="revenue"
              tone="green"
            />
            <StatCard
              label="Active staff"
              value={String(staffOverview.total)}
              detail={`${staffOverview.onShift} working today`}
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
                <a href="#team" className="text-link">View team</a>
              </div>
              <div className="team-summary">
                <div className="avatar-stack" aria-hidden="true">
                  {staffOverview.visibleOnShift.map((staff) => (
                    <span className={`team-avatar avatar-${staff.color}`} key={staff.name}>{getInitials(staff.name)}</span>
                  ))}
                  <span className="team-avatar avatar-sand">+{staffOverview.onShift - staffOverview.visibleOnShift.length}</span>
                </div>
                <div>
                  <strong>{staffOverview.onShift} of {staffOverview.total} on shift</strong>
                  <p>Next shift starts at {staffOverview.nextShift}</p>
                </div>
              </div>
              <div className="staff-note">
                <span className="availability-dot" />
                <span>All appointments are covered today</span>
              </div>
            </aside>
          </section>
          <section className="dashboard-grid dashboard-grid-sections">
            <CustomerSection appointments={appointments} />
            <ServicesSection services={services} />
          </section>
          <section className="dashboard-grid dashboard-grid-sections">
            <BusinessSettingsSection />
            <HelpSection />
          </section>
          <footer className="dashboard-footer">SalonFlow <span>·</span> Your business, beautifully in sync.</footer>
        </div>
      </main>
    </div>
  )
}

function App() {
  const [appointmentRecords, setAppointmentRecords] = useState<Appointment[]>(sampleAppointments)
  const [serviceRecords, setServiceRecords] = useState<SalonService[]>(sampleServices)
  const [customerRecords, setCustomerRecords] = useState<Customer[]>(sampleCustomers)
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

  return (
    <Routes>
      <Route path="/" element={<Dashboard appointments={appointmentRecords} services={serviceRecords} />} />
      <Route
        path="/appointments"
        element={(
          <AppointmentsPage
            appointments={appointmentRecords}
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
            services={serviceRecords}
            appointments={appointmentRecords}
            onAddService={addService}
            onUpdateService={updateService}
            onDeleteService={deleteService}
          />
        )}
      />
      <Route path="*" element={<Dashboard appointments={appointmentRecords} services={serviceRecords} />} />
    </Routes>
  )
}

export default App
