import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { serviceCategories } from '../data/dashboard'
import type { SalonService, SalonServiceDraft, ServiceCategory, ServiceStatus } from '../data/dashboard'
import { useSalonCurrency } from '../contexts/useSalonCurrency'
import './ServiceDialog.css'

export type ServiceDialogMode = 'add' | 'edit' | 'delete'

type ServiceDialogProps = {
  service: SalonService | null
  services: SalonService[]
  mode: ServiceDialogMode
  onClose: () => void
  onSave: (draft: SalonServiceDraft) => void
  onDelete: () => void
}

type ServiceForm = {
  name: string
  description: string
  category: ServiceCategory
  price: string
  durationMinutes: string
  status: ServiceStatus
}

function createForm(service: SalonService | null): ServiceForm {
  return {
    name: service?.name ?? '',
    description: service?.description ?? '',
    category: service?.category ?? serviceCategories[0],
    price: service ? String(service.price) : '',
    durationMinutes: service ? String(service.durationMinutes) : '',
    status: service?.status ?? 'Active',
  }
}

export function ServiceDialog({
  service,
  services,
  mode,
  onClose,
  onSave,
  onDelete,
}: ServiceDialogProps) {
  const currency = useSalonCurrency()
  const [form, setForm] = useState<ServiceForm>(() => createForm(service))
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = form.name.trim()
    const description = form.description.trim()
    const price = Number(form.price)
    const durationMinutes = Number(form.durationMinutes)
    const duplicateName = services.some((existing) => (
      existing.id !== service?.id && existing.name.toLocaleLowerCase() === name.toLocaleLowerCase()
    ))

    if (!name) {
      setError('Enter a service name.')
      return
    }
    if (duplicateName) {
      setError('A service with this name already exists.')
      return
    }
    if (!description) {
      setError('Enter a service description.')
      return
    }
    if (!serviceCategories.some((category) => category === form.category)) {
      setError('Choose a valid service category.')
      return
    }
    if (!form.price.trim() || !Number.isFinite(price) || price <= 0) {
      setError('Enter a price greater than zero.')
      return
    }
    if (
      !form.durationMinutes.trim()
      || !Number.isInteger(durationMinutes)
      || durationMinutes < 5
      || durationMinutes > 480
    ) {
      setError('Enter a duration between 5 and 480 whole minutes.')
      return
    }
    if (form.status !== 'Active' && form.status !== 'Inactive') {
      setError('Choose a valid service status.')
      return
    }

    onSave({ name, description, category: form.category, price, durationMinutes, status: form.status })
  }

  const title = mode === 'add' ? 'Add service' : mode === 'edit' ? 'Edit service' : 'Delete service'

  return (
    <div
      className="appointment-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="appointment-dialog service-dialog" role="dialog" aria-modal="true" aria-labelledby="service-dialog-title">
        <header className="appointment-dialog-header">
          <div>
            <p className="eyebrow">SERVICE MENU</p>
            <h2 id="service-dialog-title">{title}</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close dialog" autoFocus>
            <X size={17} />
          </button>
        </header>

        {(mode === 'add' || mode === 'edit') && (
          <form className="service-form" onSubmit={handleSave}>
            <p className="dialog-description">
              {mode === 'add'
                ? 'Add a service to your local salon menu.'
                : 'Update the details shown on your salon menu.'}
            </p>
            <label>
              Service name
              <input
                autoComplete="off"
                maxLength={80}
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>
            <label>
              Description
              <textarea
                maxLength={240}
                rows={3}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                required
              />
            </label>
            <div className="service-form-row">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(event) => {
                    const category = serviceCategories.find((item) => item === event.target.value)
                    if (category) setForm((current) => ({ ...current, category }))
                  }}
                >
                  {serviceCategories.map((category) => (
                    <option value={category} key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select
                  value={form.status}
                  onChange={(event) => {
                    const status = event.target.value
                    if (status === 'Active' || status === 'Inactive') {
                      setForm((current) => ({ ...current, status }))
                    }
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>
            <div className="service-form-row">
              <label>
                Price ({currency})
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  value={form.price}
                  onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                  required
                />
              </label>
              <label>
                Duration (minutes)
                <input
                  type="number"
                  min="5"
                  max="480"
                  step="1"
                  inputMode="numeric"
                  value={form.durationMinutes}
                  onChange={(event) => setForm((current) => ({ ...current, durationMinutes: event.target.value }))}
                  required
                />
              </label>
            </div>
            {error && <p className="service-form-error" role="alert">{error}</p>}
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Cancel</button>
              <button className="dialog-primary-button" type="submit">{mode === 'add' ? 'Add service' : 'Save changes'}</button>
            </footer>
          </form>
        )}

        {mode === 'delete' && service && (
          <div className="service-delete-confirmation">
            <p className="dialog-description">
              Delete <strong>{service.name}</strong> from the service menu?
            </p>
            <p className="cancel-note">
              Existing appointments keep their saved service and price details. This action cannot be undone.
            </p>
            <footer className="appointment-dialog-actions">
              <button className="dialog-secondary-button" type="button" onClick={onClose}>Keep service</button>
              <button className="dialog-danger-button" type="button" onClick={onDelete}>Confirm deletion</button>
            </footer>
          </div>
        )}
      </section>
    </div>
  )
}
