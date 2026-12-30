import { Search, X } from 'lucide-react'
import type { CustomerActivity } from '../data/customers'
import './CustomerFilters.css'

type CustomerFiltersProps = {
  query: string
  activity: CustomerActivity | 'all'
  onQueryChange: (query: string) => void
  onActivityChange: (activity: CustomerActivity | 'all') => void
  onClear: () => void
}

export function CustomerFilters({
  query,
  activity,
  onQueryChange,
  onActivityChange,
  onClear,
}: CustomerFiltersProps) {
  const hasFilters = query.length > 0 || activity !== 'all'

  return (
    <section className="customer-filters panel" aria-label="Filter customers">
      <label className="customer-search">
        <Search size={16} aria-hidden="true" />
        <input
          aria-label="Search customers by name, email, or phone"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search name, email, or phone"
        />
      </label>
      <label className="customer-activity-filter">
        <span>Activity</span>
        <select
          value={activity}
          onChange={(event) => onActivityChange(event.target.value as CustomerActivity | 'all')}
        >
          <option value="all">All activity</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="New">New</option>
        </select>
      </label>
      {hasFilters && (
        <button className="customer-clear-button" type="button" onClick={onClear}>
          <X size={14} /> Clear
        </button>
      )}
    </section>
  )
}
