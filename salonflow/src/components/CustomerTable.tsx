import { ArrowUpRight } from 'lucide-react'
import { getInitials } from '../data/dashboard'
import { getCustomerActivity, getCustomerMetrics, getCustomerStatusSource } from '../data/customers'
import type { Customer } from '../data/customers'
import './CustomerTable.css'

type CustomerTableProps = {
  customers: Customer[]
  onSelect: (customer: Customer) => void
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

function getActivityClass(activity: string): string {
  return `customer-activity-badge activity-${activity.toLowerCase()}`
}

export function CustomerTable({ customers, onSelect }: CustomerTableProps) {
  return (
    <div className="customer-table-responsive">
      <table className="customer-management-table">
        <thead>
          <tr>
            <th scope="col">CUSTOMER</th>
            <th scope="col">CONTACT</th>
            <th scope="col">ACTIVITY</th>
            <th scope="col">VISITS</th>
            <th scope="col">TOTAL SPEND</th>
            <th scope="col">LAST VISIT</th>
            <th scope="col" aria-label="Profile" />
          </tr>
        </thead>
        <tbody>
          {customers.map((customer) => {
            const activity = getCustomerActivity(customer)
            const metrics = getCustomerMetrics(customer)
            return (
              <tr key={customer.id}>
                <td>
                  <span className="customer-table-name">
                    <span className={`customer-avatar customer-avatar-${customer.color}`} aria-hidden="true">{getInitials(customer.name)}</span>
                    <strong>{customer.name}</strong>
                  </span>
                </td>
                <td>
                  <span className="customer-contact">
                    <span>{customer.email}</span>
                    <small>{customer.phone}</small>
                  </span>
                </td>
                <td>
                  <span className={getActivityClass(activity)}>{activity}</span>
                  <small className="customer-status-origin">{getCustomerStatusSource(customer)}</small>
                </td>
                <td className="customer-table-number">{metrics.totalVisits}</td>
                <td className="customer-table-number">{formatCurrency(metrics.totalSpend)}</td>
                <td className="customer-table-muted">{metrics.lastVisit}</td>
                <td><button className="customer-detail-link" type="button" onClick={() => onSelect(customer)}>View <ArrowUpRight size={13} /></button></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="customer-cards">
        {customers.map((customer) => {
          const activity = getCustomerActivity(customer)
          const metrics = getCustomerMetrics(customer)
          return (
            <article className="customer-card" key={customer.id}>
              <header className="customer-card-header">
                <span className="customer-table-name">
                  <span className={`customer-avatar customer-avatar-${customer.color}`} aria-hidden="true">{getInitials(customer.name)}</span>
                  <strong>{customer.name}</strong>
                </span>
                <span className="customer-card-status">
                  <span className={getActivityClass(activity)}>{activity}</span>
                  <small className="customer-status-origin">{getCustomerStatusSource(customer)}</small>
                </span>
              </header>
              <div className="customer-card-contact">
                <span>{customer.email}</span>
                <span>{customer.phone}</span>
              </div>
              <div className="customer-card-stats">
                <span><strong>{metrics.totalVisits}</strong> visits</span>
                <span><strong>{formatCurrency(metrics.totalSpend)}</strong> spent</span>
                <span>Last visit: {metrics.lastVisit}</span>
              </div>
              <button className="customer-card-details" type="button" onClick={() => onSelect(customer)}>View profile <ArrowUpRight size={13} /></button>
            </article>
          )
        })}
      </div>
      <p className="customer-count-note">{customers.length} {customers.length === 1 ? 'customer' : 'customers'} shown</p>
    </div>
  )
}
