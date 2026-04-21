import { useParams, useNavigate } from 'react-router-dom';
import { useApps } from '../context/AppsContext';
import SessionTimer from '../components/SessionTimer';
import LockOverlay from '../components/LockOverlay';
import LoadingSpinner from '../components/LoadingSpinner';

// ── SessionPage ───────────────────────────────────────────────
// Route: /session/:appId
// - Finds the app by ID from context
// - Shows LockOverlay if app is already locked
// - Shows the SessionTimer countdown
// - On stop: logs session to Firebase + navigates back to /apps

export default function SessionPage() {
  const { appId } = useParams();
  const navigate = useNavigate();
  const { apps, addSession, loadingApps } = useApps();

  if (loadingApps) return <LoadingSpinner message="Loading session..." />;

  const app = apps.find((a) => a.id === appId);

  // If app not found
  if (!app) {
    return (
      <div className="page-layout" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😕</div>
        <h2>App Not Found</h2>
        <p>This app doesn't exist or may have been deleted.</p>
        <button
          id="session-back-btn"
          className="btn btn-secondary"
          onClick={() => navigate('/apps')}
          style={{ marginTop: '1rem' }}
        >
          ← Back to Apps
        </button>
      </div>
    );
  }

  // If app is locked — show the lock screen
  if (app.isLocked) {
    return <LockOverlay app={app} />;
  }

  // Handle session stop: save to Firestore + navigate away
  const handleStop = async (elapsedSeconds) => {
    if (elapsedSeconds > 0) {
      try {
        await addSession(app.id, app.name, app.emoji, elapsedSeconds);
      } catch (err) {
        console.error('Failed to save session:', err);
      }
    }
    navigate('/apps');
  };

  return (
    <div className="page-layout">
      {/* Back button */}
      <button
        id="session-nav-back-btn"
        className="btn btn-ghost"
        onClick={() => navigate('/apps')}
        style={{ marginBottom: '1rem' }}
      >
        ← Back
      </button>

      {/* Glass card wrapping the timer */}
      <div
        className="glass-card session-page"
        style={{ margin: '0 auto', maxWidth: 560 }}
      >
        <SessionTimer app={app} onStop={handleStop} />
      </div>

      {/* Tips */}
      <div
        style={{
          maxWidth: 400,
          margin: '2rem auto 0',
          textAlign: 'center',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          lineHeight: 1.7,
        }}
      >
        💡 Keep this tab open to track your session. Press <strong>Stop & Save</strong> when done.
      </div>
    </div>
  );
}
