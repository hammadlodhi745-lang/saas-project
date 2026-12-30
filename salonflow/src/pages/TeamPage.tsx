import { Plus, Search, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DashboardHeader } from '../components/DashboardHeader'
import { EmptyState } from '../components/EmptyState'
import { StaffDialog } from '../components/StaffDialog'
import type { StaffDialogMode } from '../components/StaffDialog'
import { StaffTable } from '../components/StaffTable'
import { TeamFilters } from '../components/TeamFilters'
import { Sidebar } from '../components/Sidebar'
import { salonProfile } from '../data/dashboard'
import type { Appointment, SalonService } from '../data/dashboard'
import type { StaffMember, StaffMemberDraft, StaffStatus } from '../data/team'
import './TeamPage.css'

type TeamPageProps = {
  staffMembers: StaffMember[]
  appointments: Appointment[]
  services: SalonService[]
  onAddStaff: (draft: StaffMemberDraft) => void
  onUpdateStaff: (staffId: string, draft: StaffMemberDraft) => void
  onDeleteStaff: (staffId: string) => void
}

type ActiveDialog = {
  mode: StaffDialogMode
  staffId: string | null
} | null

export function TeamPage({
  staffMembers,
  appointments,
  services,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
}: TeamPageProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StaffStatus | 'all'>('all')
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null)

  const filteredStaff = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase()
    return staffMembers
      .filter((staff) => {
        const matchesSearch = [staff.name, staff.email, staff.phone, staff.role, staff.specialization]
          .some((value) => value.toLocaleLowerCase().includes(searchTerm))
        const matchesStatus = status === 'all' || staff.status === status
        return matchesSearch && matchesStatus
      })
      .sort((first, second) => first.name.localeCompare(second.name))
  }, [query, staffMembers, status])

  const activeStaffCount = staffMembers.filter((staff) => staff.status === 'Active').length
  const selectedStaff = activeDialog?.staffId
    ? staffMembers.find((staff) => staff.id === activeDialog.staffId) ?? null
    : null
  const hasFilters = query.length > 0 || status !== 'all'
  const activeAppointmentCount = appointments.filter((appointment) => (
    appointment.status !== 'Cancelled' && appointment.status !== 'Completed'
  )).length

  const clearFilters = () => {
    setQuery('')
    setStatus('all')
  }

  const saveStaff = (draft: StaffMemberDraft) => {
    if (!activeDialog) return
    if (activeDialog.mode === 'add') {
      onAddStaff(draft)
    } else if (activeDialog.mode === 'edit' && activeDialog.staffId) {
      onUpdateStaff(activeDialog.staffId, draft)
    }
    setActiveDialog(null)
  }

  const deleteStaff = () => {
    if (!activeDialog?.staffId) return
    onDeleteStaff(activeDialog.staffId)
    setActiveDialog(null)
  }

  return (
    <div className="app-shell">
      <Sidebar profile={salonProfile} appointmentCount={activeAppointmentCount} />
      <main className="main-content">
        <DashboardHeader profile={salonProfile} pageTitle="Team" />
        <div className="dashboard-content team-page-content">
          <section className="team-page-heading" aria-labelledby="team-page-title">
            <div>
              <p className="eyebrow">PEOPLE & SCHEDULES</p>
              <h1 id="team-page-title">Team</h1>
              <p className="welcome-copy">Manage staff profiles, service assignments, and weekly availability.</p>
            </div>
            <button className="quick-action-primary add-team-member-button" type="button" onClick={() => setActiveDialog({ mode: 'add', staffId: null })}>
              <Plus size={15} /> Add member
            </button>
          </section>

          <TeamFilters
            query={query}
            status={status}
            onQueryChange={setQuery}
            onStatusChange={setStatus}
            onClear={clearFilters}
          />

          <section className="panel team-management-panel" aria-label="Team member results">
            <div className="team-results-heading">
              <strong>{filteredStaff.length} {filteredStaff.length === 1 ? 'team member' : 'team members'}</strong>
              <span>{hasFilters ? 'Matching your filters' : `${activeStaffCount} active`}</span>
            </div>
            {filteredStaff.length > 0 ? (
              <StaffTable
                staffMembers={filteredStaff}
                services={services}
                onSelect={(staff) => setActiveDialog({ mode: 'details', staffId: staff.id })}
              />
            ) : (
              <div className="team-empty-result">
                <EmptyState
                  icon={staffMembers.length === 0 ? UsersRound : Search}
                  title={staffMembers.length === 0 ? 'No team members yet' : 'No team members found'}
                  description={staffMembers.length === 0
                    ? 'Add your first staff profile to start managing availability.'
                    : 'Try a different name, contact, role, or status filter.'}
                />
                {hasFilters && <button className="clear-empty-filters" type="button" onClick={clearFilters}>Clear filters</button>}
                {staffMembers.length === 0 && (
                  <button className="quick-action-primary add-team-member-empty-button" type="button" onClick={() => setActiveDialog({ mode: 'add', staffId: null })}>
                    <Plus size={14} /> Add member
                  </button>
                )}
              </div>
            )}
          </section>
          <p className="team-session-note">
            Sample profiles and schedules are for demonstration; changes stay in browser memory and reset on refresh. Inactive staff and inactive services are not offered for new bookings.
          </p>
        </div>
      </main>
      {activeDialog && (
        <StaffDialog
          key={`${activeDialog.mode}-${activeDialog.staffId ?? 'new'}`}
          staff={selectedStaff}
          staffMembers={staffMembers}
          appointments={appointments}
          services={services}
          mode={activeDialog.mode}
          onClose={() => setActiveDialog(null)}
          onModeChange={(mode) => setActiveDialog({ ...activeDialog, mode })}
          onSave={saveStaff}
          onDelete={deleteStaff}
        />
      )}
    </div>
  )
}
