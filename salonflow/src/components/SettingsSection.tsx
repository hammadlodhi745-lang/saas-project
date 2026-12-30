import type { FormEvent, ReactNode } from 'react'
import './SettingsSection.css'

type SettingsSectionProps = {
  id: string
  title: string
  description: string
  children: ReactNode
  isDirty: boolean
  statusMessage?: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}

export function SettingsSection({
  id,
  title,
  description,
  children,
  isDirty,
  statusMessage,
  onSubmit,
  onCancel,
}: SettingsSectionProps) {
  return (
    <form className="panel settings-section" id={id} onSubmit={onSubmit}>
      <header className="settings-section-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>
      <div className="settings-section-content">{children}</div>
      <footer className="settings-section-actions">
        {statusMessage && <span className="settings-saved-note" role="status">{statusMessage}</span>}
        <div className="settings-section-buttons">
          <button
            className="settings-secondary-button"
            type="button"
            onClick={onCancel}
            disabled={!isDirty}
            aria-label={`Cancel ${title} changes`}
          >
            Cancel
          </button>
          <button
            className="quick-action-primary settings-save-button"
            type="submit"
            disabled={!isDirty}
            aria-label={`Save ${title}`}
          >
            Save changes
          </button>
        </div>
      </footer>
    </form>
  )
}
