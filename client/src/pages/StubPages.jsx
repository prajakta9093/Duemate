/** Placeholder pages for upcoming feature phases (Calendar, Notes, Reminders, Search) */

export function CalendarPage() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Calendar</h1>
        <p className="page-subtitle">FullCalendar integration arrives in Phase 5.</p>
      </div>
      <div className="card card-elevated" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Calendar coming in Phase 5</p>
      </div>
    </div>
  );
}

export function NotesPage() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Notes</h1>
        <p className="page-subtitle">TipTap rich-text notes arrive in Phase 6.</p>
      </div>
      <div className="card card-elevated" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Notes coming in Phase 6</p>
      </div>
    </div>
  );
}

export function RemindersPage() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reminders</h1>
        <p className="page-subtitle">Smart reminders arrive in Phase 4.</p>
      </div>
      <div className="card card-elevated" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Reminders coming in Phase 4</p>
      </div>
    </div>
  );
}

export function SearchPage() {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Search Results</h1>
        <p className="page-subtitle">Global search arrives in Phase 9.</p>
      </div>
      <div className="card card-elevated" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Search coming in Phase 9</p>
      </div>
    </div>
  );
}
