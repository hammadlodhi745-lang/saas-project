import { Pencil, Trash2 } from 'lucide-react'
import { formatDurationMinutes } from '../data/dashboard'
import type { SalonService } from '../data/dashboard'
import './ServiceTable.css'

type ServiceTableProps = {
  services: SalonService[]
  onEdit: (service: SalonService) => void
  onDelete: (service: SalonService) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

function ServiceActions({
  service,
  onEdit,
  onDelete,
}: Omit<ServiceTableProps, 'services'> & { service: SalonService }) {
  return (
    <div className="service-actions">
      <button
        className="icon-button"
        type="button"
        aria-label={`Edit ${service.name}`}
        onClick={() => onEdit(service)}
      >
        <Pencil size={14} />
      </button>
      <button
        className="icon-button service-delete-button"
        type="button"
        aria-label={`Delete ${service.name}`}
        onClick={() => onDelete(service)}
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}

export function ServiceTable({ services, onEdit, onDelete }: ServiceTableProps) {
  return (
    <>
      <div className="service-table-responsive">
        <table className="service-management-table">
          <thead>
            <tr>
              <th scope="col">SERVICE</th>
              <th scope="col">CATEGORY</th>
              <th scope="col">PRICE</th>
              <th scope="col">DURATION</th>
              <th scope="col">STATUS</th>
              <th scope="col" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.id}>
                <td>
                  <div className="service-table-name">
                    <strong>{service.name}</strong>
                    <small>{service.description}</small>
                  </div>
                </td>
                <td>{service.category}</td>
                <td className="service-table-price">{formatCurrency(service.price)}</td>
                <td>{formatDurationMinutes(service.durationMinutes)}</td>
                <td>
                  <span className={`service-status-badge ${service.status === 'Active' ? 'is-active' : 'is-inactive'}`}>
                    {service.status}
                  </span>
                </td>
                <td>
                  <ServiceActions service={service} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="service-cards">
        {services.map((service) => (
          <article className="service-card" key={service.id}>
            <header className="service-card-heading">
              <div>
                <strong>{service.name}</strong>
                <span>{service.category}</span>
              </div>
              <span className={`service-status-badge ${service.status === 'Active' ? 'is-active' : 'is-inactive'}`}>
                {service.status}
              </span>
            </header>
            <p className="service-card-description">{service.description}</p>
            <div className="service-card-details">
              <span>Price <strong>{formatCurrency(service.price)}</strong></span>
              <span>Duration <strong>{formatDurationMinutes(service.durationMinutes)}</strong></span>
            </div>
            <ServiceActions service={service} onEdit={onEdit} onDelete={onDelete} />
          </article>
        ))}
      </div>
    </>
  )
}
