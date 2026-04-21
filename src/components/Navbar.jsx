import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/authService';

// Nav links config — reused for desktop + mobile nav
const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/apps', label: 'My Apps', icon: '📱' },
  { to: '/history', label: 'History', icon: '📅' },
];

export default function Navbar() {
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Get first letter of display name or email for avatar
  const avatarLetter = user?.displayName?.[0] || user?.email?.[0] || '?';
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <>
      {/* ── Desktop Navbar ─────────────────────────────── */}
      <header className="navbar" role="banner">
        {/* Brand */}
        <Link to="/dashboard" className="navbar-brand" aria-label="FocusGuard Home">
          <span className="navbar-brand-icon" aria-hidden="true">🛡️</span>
          FocusGuard
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Main navigation">
          <ul className="navbar-nav">
            {NAV_LINKS.map(({ to, label, icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) => isActive ? 'active' : ''}
                  aria-current={undefined}
                >
                  <span aria-hidden="true">{icon}</span>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* User + Logout */}
        <div className="navbar-user">
          <div className="navbar-avatar" aria-hidden="true" title={displayName}>
            {avatarLetter.toUpperCase()}
          </div>
          <button
            id="navbar-logout-btn"
            className="btn btn-secondary btn-sm"
            onClick={handleLogout}
            aria-label="Log out"
          >
            Log out
          </button>
        </div>
      </header>

      {/* ── Mobile Bottom Nav ──────────────────────────── */}
      <nav className="navbar-nav-mobile" aria-label="Mobile navigation">
        {NAV_LINKS.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => isActive ? 'active' : ''}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              fontSize: '0.65rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
              padding: '0.375rem 0.75rem',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              textDecoration: 'none',
            }}
          >
            <span style={{ fontSize: '1.25rem' }}>{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
