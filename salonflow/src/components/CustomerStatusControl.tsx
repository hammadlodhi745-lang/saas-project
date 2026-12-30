import { getAutomaticCustomerActivity } from '../data/customers'
import type { Customer, CustomerStatusOverride } from '../data/customers'
import './CustomerStatusControl.css'

type CustomerStatusControlProps = {
  customer: Customer
  onUpdateStatus: (customerId: string, statusOverride: CustomerStatusOverride | null) => void
}

export function CustomerStatusControl({ customer, onUpdateStatus }: CustomerStatusControlProps) {
  const automaticActivity = getAutomaticCustomerActivity(customer)
  const hasManualOverride = customer.statusOverride !== undefined && automaticActivity !== 'New'

  return (
    <div className="customer-status-control">
      <div className="customer-status-control-copy">
        <strong>Status management</strong>
        <small>{hasManualOverride ? 'Manual override' : 'Automatic from completed visits'}</small>
      </div>
      {hasManualOverride ? (
        <button
          className="customer-status-reset"
          type="button"
          onClick={() => onUpdateStatus(customer.id, null)}
        >
          Reset to automatic
        </button>
      ) : automaticActivity === 'New' ? (
        <p className="customer-status-auto-note">New stays automatic until a completed visit.</p>
      ) : (
        <label className="customer-status-select">
          <span>Set manually</span>
          <select
            aria-label="Set customer status"
            value=""
            onChange={(event) => {
              const status = event.target.value
              if (status === 'Active' || status === 'Inactive') {
                onUpdateStatus(customer.id, status)
              }
            }}
          >
            <option value="">Choose status</option>
            <option value="Active">Set Active</option>
            <option value="Inactive">Set Inactive</option>
          </select>
        </label>
      )}
    </div>
  )
}
