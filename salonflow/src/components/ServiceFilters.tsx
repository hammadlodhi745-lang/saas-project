import { Search, X } from 'lucide-react'
import { serviceCategories } from '../data/dashboard'
import type { ServiceCategory } from '../data/dashboard'
import './ServiceFilters.css'

type ServiceFiltersProps = {
  query: string
  category: ServiceCategory | 'all'
  onQueryChange: (query: string) => void
  onCategoryChange: (category: ServiceCategory | 'all') => void
  onClear: () => void
}

export function ServiceFilters({
  query,
  category,
  onQueryChange,
  onCategoryChange,
  onClear,
}: ServiceFiltersProps) {
  const hasFilters = query.length > 0 || category !== 'all'

  return (
    <section className="service-filters panel" aria-label="Filter services">
      <label className="service-search">
        <Search size={16} aria-hidden="true" />
        <input
          aria-label="Search services"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search service name or description"
        />
      </label>
      <label className="service-category-filter">
        <span>Category</span>
        <select
          value={category}
          onChange={(event) => {
            const value = event.target.value
            if (value === 'all') {
              onCategoryChange('all')
            } else {
              const selectedCategory = serviceCategories.find((item) => item === value)
              if (selectedCategory) onCategoryChange(selectedCategory)
            }
          }}
        >
          <option value="all">All categories</option>
          {serviceCategories.map((serviceCategory) => (
            <option value={serviceCategory} key={serviceCategory}>{serviceCategory}</option>
          ))}
        </select>
      </label>
      {hasFilters && (
        <button className="service-clear-button" type="button" onClick={onClear}>
          <X size={14} /> Clear
        </button>
      )}
    </section>
  )
}
