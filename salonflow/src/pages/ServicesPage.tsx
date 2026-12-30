import { Plus, Scissors, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DashboardHeader } from '../components/DashboardHeader'
import { EmptyState } from '../components/EmptyState'
import { ServiceDialog } from '../components/ServiceDialog'
import type { ServiceDialogMode } from '../components/ServiceDialog'
import { ServiceFilters } from '../components/ServiceFilters'
import { ServiceTable } from '../components/ServiceTable'
import { Sidebar } from '../components/Sidebar'
import { getActiveServices } from '../data/dashboard'
import type { Appointment, SalonProfile, SalonService, SalonServiceDraft, ServiceCategory } from '../data/dashboard'
import './ServicesPage.css'

type ServicesPageProps = {
  profile: SalonProfile
  services: SalonService[]
  appointments: Appointment[]
  onAddService: (draft: SalonServiceDraft) => void
  onUpdateService: (serviceId: string, draft: SalonServiceDraft) => void
  onDeleteService: (serviceId: string) => void
}

type ActiveDialog = {
  mode: ServiceDialogMode
  serviceId: string | null
} | null

export function ServicesPage({
  profile,
  services,
  appointments,
  onAddService,
  onUpdateService,
  onDeleteService,
}: ServicesPageProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<ServiceCategory | 'all'>('all')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)

  const filteredServices = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase()
    return services
      .filter((service) => {
        const matchesSearch = [service.name, service.description, service.category]
          .some((value) => value.toLocaleLowerCase().includes(searchTerm))
        const matchesCategory = category === 'all' || service.category === category
        return matchesSearch && matchesCategory
      })
      .sort((first, second) => first.name.localeCompare(second.name))
  }, [category, query, services])

  const activeServicesCount = getActiveServices(services).length
  const selectedService = activeDialog?.serviceId
    ? services.find((service) => service.id === activeDialog.serviceId) ?? null
    : null
  const hasFilters = query.length > 0 || category !== 'all'
  const activeAppointmentCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length

  const clearFilters = () => {
    setQuery('')
    setCategory('all')
  }

  const saveService = (draft: SalonServiceDraft) => {
    if (!activeDialog) return
    if (activeDialog.mode === 'add') {
      onAddService(draft)
    } else if (activeDialog.mode === 'edit' && activeDialog.serviceId) {
      onUpdateService(activeDialog.serviceId, draft)
    }
    setActiveDialog(null)
  }

  const deleteService = () => {
    if (!activeDialog?.serviceId) return
    onDeleteService(activeDialog.serviceId)
    setActiveDialog(null)
  }

  return (
    <div className="app-shell">
      <Sidebar profile={profile} appointmentCount={activeAppointmentCount} />
      <main className="main-content">
        <DashboardHeader profile={profile} pageTitle="Services" />
        <div className="dashboard-content services-page-content">
          <section className="services-page-heading" aria-labelledby="services-page-title">
            <div>
              <p className="eyebrow">SALON MENU</p>
              <h1 id="services-page-title">Services</h1>
              <p className="welcome-copy">Manage your service descriptions, pricing, and availability.</p>
            </div>
            <button className="quick-action-primary add-service-button" type="button" onClick={() => setActiveDialog({ mode: 'add', serviceId: null })}>
              <Plus size={15} /> Add service
            </button>
          </section>

          <ServiceFilters
            query={query}
            category={category}
            onQueryChange={setQuery}
            onCategoryChange={setCategory}
            onClear={clearFilters}
          />

          <section className="panel service-management-panel" aria-label="Service results">
            <div className="service-results-heading">
              <strong>{filteredServices.length} {filteredServices.length === 1 ? 'service' : 'services'}</strong>
              <span>{hasFilters ? 'Matching your filters' : `${activeServicesCount} active`}</span>
            </div>
            {filteredServices.length > 0 ? (
              <ServiceTable
                services={filteredServices}
                onEdit={(service) => setActiveDialog({ mode: 'edit', serviceId: service.id })}
                onDelete={(service) => setActiveDialog({ mode: 'delete', serviceId: service.id })}
              />
            ) : (
              <div className="service-empty-result">
                <EmptyState
                  icon={services.length === 0 ? Scissors : Search}
                  title={services.length === 0 ? 'No services yet' : 'No services found'}
                  description={services.length === 0
                    ? 'Add your first service to build your salon menu.'
                    : 'Try another service name or category.'}
                />
                {hasFilters && <button className="clear-empty-filters" type="button" onClick={clearFilters}>Clear filters</button>}
                {services.length === 0 && (
                  <button className="quick-action-primary add-service-empty-button" type="button" onClick={() => setActiveDialog({ mode: 'add', serviceId: null })}>
                    <Plus size={14} /> Add service
                  </button>
                )}
              </div>
            )}
          </section>
          <p className="services-session-note">
            Catalog entries are sample data; changes stay in browser memory and reset on refresh. Only active services appear in the salon menu, and existing appointments retain their saved service and price.
          </p>
        </div>
      </main>
      {activeDialog && (
        <ServiceDialog
          key={`${activeDialog.mode}-${activeDialog.serviceId ?? 'new'}`}
          service={selectedService}
          services={services}
          mode={activeDialog.mode}
          onClose={() => setActiveDialog(null)}
          onSave={saveService}
          onDelete={deleteService}
        />
      )}
    </div>
  )
}
