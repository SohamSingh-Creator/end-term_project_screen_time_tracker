import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import UsageBar from './UsageBar';

// ── AppCard ──────────────────────────────────────────────────
// Displays a single tracked app with:
//   - Emoji, name, and daily limit
//   - Animated usage bar
//   - Lock badge if limit exceeded
//   - Edit / Delete / Start Session actions

export default function AppCard({ app, onEdit, onDelete }) {
  const navigate = useNavigate();

  // Memoized derived display values
  const { usedLabel, timeLeftLabel } = useMemo(() => {
    const usedSeconds = app.usedToday || 0;
    const limitSeconds = (app.limitMinutes || 0) * 60;
    const timeLeft = Math.max(0, limitSeconds - usedSeconds);

    const fmt = (s) => {
      const h = Math.floor(s / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      if (h > 0) return `${h}h ${m}m`;
      if (m > 0) return `${m}m`;
      return `${sec}s`;
    };

    return {
      usedLabel: fmt(usedSeconds),
      timeLeftLabel: app.isLocked ? 'Limit Hit' : fmt(timeLeft),
    };
  }, [app.usedToday, app.limitMinutes, app.isLocked]);

  const handleStartSession = () => {
    navigate(`/session/${app.id}`);
  };

  return (
    <article
      className={`app-card ${app.isLocked ? 'locked' : ''}`}
      aria-label={`${app.name} app card`}
    >
      <div className="app-card-header">
        <span className="app-card-emoji" role="img" aria-label={app.name}>
          {app.emoji || '📱'}
        </span>
        <div className="app-card-actions">
          <button
            id={`edit-${app.id}`}
            className="btn btn-ghost btn-icon"
            onClick={() => onEdit(app)}
            aria-label={`Edit ${app.name}`}
            data-tooltip="Edit"
          >
            ✏️
          </button>
          <button
            id={`delete-${app.id}`}
            className="btn btn-ghost btn-icon"
            onClick={() => onDelete(app)}
            aria-label={`Delete ${app.name}`}
            data-tooltip="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className="app-card-name">{app.name}</div>
      <div className="app-card-limit">
        Daily limit: <strong>{app.limitMinutes} min</strong>
      </div>

      {/* Usage stats */}
      <div className="app-card-stats">
        <div className="app-stat">
          <span className="app-stat-value">{usedLabel}</span>
          <span className="app-stat-label">Used Today</span>
        </div>
        <div className="app-stat">
          <span className="app-stat-value" style={{ color: app.isLocked ? 'var(--danger)' : 'var(--success)' }}>
            {timeLeftLabel}
          </span>
          <span className="app-stat-label">Remaining</span>
        </div>
      </div>

      {/* Animated usage bar */}
      <UsageBar usedSeconds={app.usedToday || 0} limitMinutes={app.limitMinutes || 1} />

      {/* Footer: lock badge OR start session button */}
      {app.isLocked ? (
        <div className="lock-badge" role="status">
          🔒 Locked — resets at midnight
        </div>
      ) : (
        <button
          id={`start-session-${app.id}`}
          className="btn btn-primary"
          onClick={handleStartSession}
          style={{ width: '100%', marginTop: '0.25rem' }}
          aria-label={`Start session for ${app.name}`}
        >
          ▶ Start Session
        </button>
      )}
    </article>
  );
}
