import { ArrowDownLeft } from 'lucide-react'
import { activities, getInitials } from '../data/dashboard'
import { EmptyState } from './EmptyState'
import './ActivityFeed.css'

export function ActivityFeed() {
  return (
    <section className="panel activity-panel" id="activity" aria-labelledby="activity-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">LATEST UPDATES</p>
          <h2 id="activity-title">Recent activity</h2>
        </div>
        <span className="activity-menu" aria-hidden="true">···</span>
      </div>
      {activities.length === 0 ? (
        <EmptyState icon={ArrowDownLeft} title="No recent activity" description="New bookings and updates will appear here." />
      ) : (
        <div className="activity-list">
          {activities.map(({ title, detail, time, avatarTone, icon: Icon, tone }) => (
            <article className="activity-item" key={`${title}-${detail}`}>
              <span className={`activity-avatar customer-avatar-${avatarTone}`} aria-hidden="true">{getInitials(title)}</span>
              <div className="activity-copy">
                <p><strong>{title}</strong> {detail}</p>
                <time>{time}</time>
              </div>
              <span className={`activity-type activity-type-${tone}`}><Icon size={13} /></span>
            </article>
          ))}
        </div>
      )}
      <a className="activity-footer" href="#activity">View all activity <span>→</span></a>
    </section>
  )
}
