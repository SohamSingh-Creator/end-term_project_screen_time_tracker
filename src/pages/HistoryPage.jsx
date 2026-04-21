import { useMemo } from 'react';
import { useAppsData } from '../hooks/useAppsData';
import LoadingSpinner from '../components/LoadingSpinner';

// ── HistoryPage ───────────────────────────────────────────────
// Displays all past sessions grouped by date (most recent first).
// Uses useMemo to group sessions efficiently.

export default function HistoryPage() {
  const { sessions, loadingApps, formatDuration } = useAppsData();

  // Group sessions by date using useMemo
  const groupedSessions = useMemo(() => {
    const groups = {};
    sessions.forEach((s) => {
      const key = s.date || 'Unknown';
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    });

    // Sort dates descending
    return Object.entries(groups).sort(([a], [b]) => (a > b ? -1 : 1));
  }, [sessions]);

  // Format date string to human-readable
  const formatDate = (dateStr) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (dateStr === today) return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    try {
      return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Per-group total
  const groupTotal = useMemo(() => {
    const totals = {};
    groupedSessions.forEach(([date, items]) => {
      totals[date] = items.reduce((sum, s) => sum + (s.duration || 0), 0);
    });
    return totals;
  }, [groupedSessions]);

  if (loadingApps) return <LoadingSpinner message="Loading history..." />;

  return (
    <div className="page-layout" style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <div className="page-header">
        <h1>Session History</h1>
        <p>All your recorded screen time sessions, grouped by date.</p>
      </div>

      {/* Summary chip */}
      {sessions.length > 0 && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            background: 'rgba(124,58,237,0.12)',
            border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '9999px',
            fontSize: '0.875rem',
            color: '#a78bfa',
            marginBottom: '2rem',
          }}
        >
          📊 {sessions.length} total session{sessions.length !== 1 ? 's' : ''} logged
        </div>
      )}

      {/* Empty state */}
      {groupedSessions.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">📅</span>
          <h3>No sessions yet</h3>
          <p>Start a session from the Apps page to begin tracking your screen time.</p>
        </div>
      ) : (
        groupedSessions.map(([date, items]) => (
          <div key={date} className="history-group">
            {/* Date header */}
            <div
              className="history-date-header"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>{formatDate(date)}</span>
              <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
                {formatDuration(groupTotal[date])} total
              </span>
            </div>

            {/* Session items */}
            {items.map((session) => (
              <div key={session.id} className="history-item">
                <span className="history-emoji" role="img" aria-label={session.appName}>
                  {session.emoji || '📱'}
                </span>
                <div className="history-info">
                  <div className="history-app-name">{session.appName}</div>
                  <div className="history-date-time">
                    {date === new Date().toISOString().split('T')[0] ? 'Today' : date}
                  </div>
                </div>
                <div className="history-duration">{formatDuration(session.duration || 0)}</div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
