import { Plus, Search, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { CustomerDialog } from '../components/CustomerDialog'
import type { CustomerDialogMode } from '../components/CustomerDialog'
import { CustomerFilters } from '../components/CustomerFilters'
import { CustomerTable } from '../components/CustomerTable'
import { DashboardHeader } from '../components/DashboardHeader'
import { EmptyState } from '../components/EmptyState'
import { Sidebar } from '../components/Sidebar'
import { salonProfile } from '../data/dashboard'
import type { Appointment } from '../data/dashboard'
import { getCustomerActivity } from '../data/customers'
import type { Customer, CustomerActivity, CustomerDraft, CustomerStatusOverride } from '../data/customers'
import './CustomersPage.css'

type CustomersPageProps = {
  customers: Customer[]
  appointments: Appointment[]
  onAddCustomer: (draft: CustomerDraft) => void
  onUpdateCustomer: (customerId: string, draft: CustomerDraft) => void
  onUpdateStatus: (customerId: string, statusOverride: CustomerStatusOverride | null) => void
  onDeleteCustomer: (customerId: string) => void
}

type ActiveDialog = {
  mode: CustomerDialogMode
  customerId: string | null
} | null

export function CustomersPage({
  customers,
  appointments,
  onAddCustomer,
  onUpdateCustomer,
  onUpdateStatus,
  onDeleteCustomer,
}: CustomersPageProps) {
  const [query, setQuery] = useState('')
  const [activity, setActivity] = useState<CustomerActivity | 'all'>('all')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)

  const filteredCustomers = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase()
    return customers
      .filter((customer) => {
        const digits = searchTerm.replace(/\D/g, '')
        const isPhoneSearch = digits.length > 0 && /^[+0-9(). -]+$/.test(searchTerm)
        const matchesSearch = [
          customer.name,
          customer.email,
          customer.phone,
        ].some((value) => value.toLocaleLowerCase().includes(searchTerm))
          || (isPhoneSearch && customer.phone.replace(/\D/g, '').includes(digits))
        const matchesActivity = activity === 'all' || getCustomerActivity(customer) === activity
        return matchesSearch && matchesActivity
      })
      .sort((first, second) => first.name.localeCompare(second.name))
  }, [activity, customers, query])

  const activeAppointmentsCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length
  const selectedCustomer = activeDialog?.customerId
    ? customers.find((customer) => customer.id === activeDialog.customerId) ?? null
    : null
  const hasFilters = query.length > 0 || activity !== 'all'

  const clearFilters = () => {
    setQuery('')
    setActivity('all')
  }

  const saveCustomer = (draft: CustomerDraft) => {
    if (!activeDialog) return
    if (activeDialog.mode === 'add') {
      onAddCustomer(draft)
    } else if (activeDialog.mode === 'edit' && activeDialog.customerId) {
      onUpdateCustomer(activeDialog.customerId, draft)
    }
    setActiveDialog(null)
  }

  const deleteCustomer = () => {
    if (!activeDialog?.customerId) return
    onDeleteCustomer(activeDialog.customerId)
    setActiveDialog(null)
  }

  return (
    <div className="app-shell">
      <Sidebar
        profile={salonProfile}
        appointmentCount={activeAppointmentsCount}
      />
      <main className="main-content">
        <DashboardHeader profile={salonProfile} pageTitle="Customers" />
        <div className="dashboard-content customers-page-content">
          <section className="customers-page-heading" aria-labelledby="customers-page-title">
            <div>
              <p className="eyebrow">CUSTOMER RELATIONSHIPS</p>
              <h1 id="customers-page-title">Customers</h1>
              <p className="welcome-copy">Keep customer details, visit history, and preferences in one place.</p>
            </div>
            <button className="quick-action-primary add-customer-button" type="button" onClick={() => setActiveDialog({ mode: 'add', customerId: null })}>
              <Plus size={15} /> Add customer
            </button>
          </section>

          <CustomerFilters
            query={query}
            activity={activity}
            onQueryChange={setQuery}
            onActivityChange={setActivity}
            onClear={clearFilters}
          />

          <section className="panel customer-management-panel" aria-label="Customer results">
            <div className="customer-results-heading">
              <strong>{filteredCustomers.length} {filteredCustomers.length === 1 ? 'customer' : 'customers'}</strong>
              <span>{hasFilters ? 'Matching your filters' : 'All customer records'}</span>
            </div>
            {filteredCustomers.length > 0 ? (
              <CustomerTable
                customers={filteredCustomers}
                onSelect={(customer) => setActiveDialog({ mode: 'details', customerId: customer.id })}
              />
            ) : (
              <div className="customer-empty-result">
                <EmptyState
                  icon={customers.length === 0 ? UsersRound : Search}
                  title={customers.length === 0 ? 'No customers yet' : 'No customers found'}
                  description={customers.length === 0
                    ? 'Add your first customer to start a visit history.'
                    : 'Try another name, email, phone number, or activity filter.'}
                />
                {hasFilters && <button className="clear-empty-filters" type="button" onClick={clearFilters}>Clear filters</button>}
              </div>
            )}
          </section>
          <p className="customers-session-note">Sample records are shown; changes stay in browser memory and reset on refresh. Nothing is saved to a backend.</p>
        </div>
      </main>
      {activeDialog && (
        <CustomerDialog
          key={`${activeDialog.mode}-${activeDialog.customerId ?? 'new'}`}
          customer={selectedCustomer}
          customers={customers}
          appointments={appointments}
          mode={activeDialog.mode}
          onClose={() => setActiveDialog(null)}
          onModeChange={(mode) => setActiveDialog({ ...activeDialog, mode })}
          onSave={saveCustomer}
          onUpdateStatus={onUpdateStatus}
          onDelete={deleteCustomer}
        />
      )}
    </div>
  )
}
