import { Search, X } from 'lucide-react'
import type { StaffStatus } from '../data/team'
import './TeamFilters.css'

type TeamFiltersProps = {
  query: string
  status: StaffStatus | 'all'
  onQueryChange: (query: string) => void
  onStatusChange: (status: StaffStatus | 'all') => void
  onClear: () => void
}

export function TeamFilters({
  query,
  status,
  onQueryChange,
  onStatusChange,
  onClear,
}: TeamFiltersProps) {
  const hasFilters = query.length > 0 || status !== 'all'

  return (
    <section className="team-filters panel" aria-label="Filter team members">
      <label className="team-search">
        <Search size={16} aria-hidden="true" />
        <input
          aria-label="Search team members"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search name, email, role, or phone"
        />
      </label>
      <label className="team-status-filter">
        <span>Status</span>
        <select
          value={status}
          onChange={(event) => {
            if (event.target.value === 'all') onStatusChange('all')
            else if (event.target.value === 'Active' || event.target.value === 'Inactive') {
              onStatusChange(event.target.value)
            }
          }}
        >
          <option value="all">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </label>
      {hasFilters && (
        <button className="team-clear-button" type="button" onClick={onClear}>
          <X size={14} /> Clear
        </button>
      )}
    </section>
  )
}
