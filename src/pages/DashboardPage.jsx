import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppsData } from '../hooks/useAppsData';
import AppCard from '../components/AppCard';
import LoadingSpinner from '../components/LoadingSpinner';

// ── DashboardPage ─────────────────────────────────────────────
// Landing page after login. Shows:
//   - Overview stats (total apps, screen time today, locked count)
//   - Quick-start cards for all tracked apps
// Lazy loaded via React.lazy from App.jsx

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    apps,
    loadingApps,
    totalScreenTimeToday,
    mostUsedApp,
    lockedCount,
    sessionsToday,
    formatDuration,
    deleteApp,
    updateApp,
  } = useAppsData();

  // Greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'there';

  if (loadingApps) return <LoadingSpinner message="Loading your data..." />;

  return (
    <div className="page-layout" style={{ paddingBottom: '5rem' }}>
      {/* Page header */}
      <div className="page-header">
        <h1>
          {greeting},{' '}
          <span className="text-gradient">{displayName}</span> 👋
        </h1>
        <p>Here's your screen time overview for today.</p>
      </div>

      {/* ── Stats Row ─────────────────────────────────────── */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-card-icon">⏱️</span>
          <div className="stat-card-value">{formatDuration(totalScreenTimeToday)}</div>
          <div className="stat-card-label">Total Screen Time</div>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">📱</span>
          <div className="stat-card-value">{apps.length}</div>
          <div className="stat-card-label">Tracked Apps</div>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">🔒</span>
          <div className="stat-card-value" style={{ color: lockedCount > 0 ? 'var(--danger)' : 'inherit' }}>
            {lockedCount}
          </div>
          <div className="stat-card-label">Apps Locked</div>
        </div>
        <div className="stat-card">
          <span className="stat-card-icon">🎯</span>
          <div className="stat-card-value">{sessionsToday}</div>
          <div className="stat-card-label">Sessions Today</div>
        </div>
      </div>

      {/* ── Most Used App Banner ───────────────────────── */}
      {mostUsedApp && mostUsedApp.usedToday > 0 && (
        <div
          className="glass-card"
          style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}
        >
          <span style={{ fontSize: '2rem' }}>{mostUsedApp.emoji}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.2rem' }}>
              Most Used Today
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>
              {mostUsedApp.name} — {formatDuration(mostUsedApp.usedToday)}
            </div>
          </div>
          <Link to={`/session/${mostUsedApp.id}`} className="btn btn-secondary btn-sm">
            Track →
          </Link>
        </div>
      )}

      {/* ── Apps Quick-Start ───────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h2>Your Apps</h2>
        <Link to="/apps" className="btn btn-secondary btn-sm" id="dashboard-manage-apps-link">
          Manage Apps →
        </Link>
      </div>

      {apps.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">📱</span>
          <h3>No apps tracked yet</h3>
          <p>Add your first app to start monitoring your screen time</p>
          <Link to="/apps" className="btn btn-primary" id="dashboard-add-first-app-btn">
            ➕ Add Your First App
          </Link>
        </div>
      ) : (
        <div className="apps-grid">
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              onEdit={() => {}} // edit handled in AppsPage
              onDelete={() => deleteApp(app.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
