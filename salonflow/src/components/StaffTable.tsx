import { ArrowUpRight } from 'lucide-react'
import type { SalonService } from '../data/dashboard'
import { getActiveAssignedServices, getStaffAvatarLabel } from '../data/team'
import type { StaffMember } from '../data/team'
import './StaffTable.css'

type StaffTableProps = {
  staffMembers: StaffMember[]
  services: SalonService[]
  onSelect: (staff: StaffMember) => void
}

function getDaySummary(staff: StaffMember): string {
  return staff.workSchedule.map((shift) => shift.day.slice(0, 3)).join(' · ') || 'No days set'
}

export function StaffTable({ staffMembers, services, onSelect }: StaffTableProps) {
  return (
    <>
      <div className="staff-table-responsive">
        <table className="staff-management-table">
          <thead>
            <tr>
              <th scope="col">TEAM MEMBER</th>
              <th scope="col">ROLE</th>
              <th scope="col">ACTIVE SERVICES</th>
              <th scope="col">WORKING DAYS</th>
              <th scope="col">STATUS</th>
              <th scope="col" aria-label="Profile" />
            </tr>
          </thead>
          <tbody>
            {staffMembers.map((staff) => {
              const assignedServices = getActiveAssignedServices(staff, services)
              return (
                <tr key={staff.id}>
                  <td>
                    <span className="staff-table-identity">
                      <span className={`staff-avatar avatar-${staff.color}`} aria-hidden="true">{getStaffAvatarLabel(staff.name)}</span>
                      <span>
                        <strong>{staff.name}</strong>
                        <small>{staff.email}</small>
                      </span>
                    </span>
                  </td>
                  <td>
                    <span className="staff-role">
                      <strong>{staff.role}</strong>
                      <small>{staff.specialization}</small>
                    </span>
                  </td>
                  <td className="staff-services-cell">
                    {assignedServices.length > 0
                      ? assignedServices.map((service) => service.name).join(', ')
                      : 'No active services'}
                  </td>
                  <td className="staff-days-cell">{getDaySummary(staff)}</td>
                  <td>
                    <span className={`staff-status-badge ${staff.status === 'Active' ? 'is-active' : 'is-inactive'}`}>
                      {staff.status}
                    </span>
                  </td>
                  <td>
                    <button className="staff-detail-link" type="button" onClick={() => onSelect(staff)}>
                      Profile <ArrowUpRight size={13} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="staff-cards">
        {staffMembers.map((staff) => {
          const assignedServices = getActiveAssignedServices(staff, services)
          return (
            <article className="staff-card-item" key={staff.id}>
              <header className="staff-card-header">
                <span className="staff-table-identity">
                  <span className={`staff-avatar avatar-${staff.color}`} aria-hidden="true">{getStaffAvatarLabel(staff.name)}</span>
                  <span>
                    <strong>{staff.name}</strong>
                    <small>{staff.role}</small>
                  </span>
                </span>
                <span className={`staff-status-badge ${staff.status === 'Active' ? 'is-active' : 'is-inactive'}`}>
                  {staff.status}
                </span>
              </header>
              <div className="staff-card-contact">
                <span>{staff.email}</span>
                <span>{staff.phone}</span>
              </div>
              <p className="staff-card-specialty">{staff.specialization}</p>
              <div className="staff-card-meta">
                <span>Services <strong>{assignedServices.length}</strong></span>
                <span>Days <strong>{staff.workSchedule.length}</strong></span>
              </div>
              <button className="staff-card-profile" type="button" onClick={() => onSelect(staff)}>
                View profile <ArrowUpRight size={13} />
              </button>
            </article>
          )
        })}
      </div>
    </>
  )
}
