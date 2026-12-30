import { CalendarDays, Search, X } from 'lucide-react'
import { appointmentStatuses } from '../data/dashboard'
import type { AppointmentStatus } from '../data/dashboard'
import './AppointmentFilters.css'

type AppointmentFiltersProps = {
  search: string
  status: AppointmentStatus | 'all'
  date: string
  onSearchChange: (value: string) => void
  onStatusChange: (value: AppointmentStatus | 'all') => void
  onDateChange: (value: string) => void
  onClear: () => void
}

export function AppointmentFilters({
  search,
  status,
  date,
  onSearchChange,
  onStatusChange,
  onDateChange,
  onClear,
}: AppointmentFiltersProps) {
  const hasFilters = search.length > 0 || status !== 'all' || date.length > 0

  return (
    <section className="appointment-filters panel" aria-label="Filter appointments">
      <label className="appointment-search">
        <Search size={16} aria-hidden="true" />
        <input
          aria-label="Search customers"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search customer name"
        />
      </label>
      <label className="appointment-filter-control">
        <span>Status</span>
        <select value={status} onChange={(event) => onStatusChange(event.target.value as AppointmentStatus | 'all')}>
          <option value="all">All statuses</option>
          {appointmentStatuses.map((appointmentStatus) => (
            <option value={appointmentStatus} key={appointmentStatus}>{appointmentStatus}</option>
          ))}
        </select>
      </label>
      <label className="appointment-filter-control appointment-date-filter">
        <span>Date</span>
        <span className="date-input-wrap">
          <CalendarDays size={14} aria-hidden="true" />
          <input type="date" value={date} onChange={(event) => onDateChange(event.target.value)} />
        </span>
      </label>
      {hasFilters && (
        <button className="clear-filters-button" type="button" onClick={onClear}>
          <X size={14} /> Clear
        </button>
      )}
    </section>
  )
}
