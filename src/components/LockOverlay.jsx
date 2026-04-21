import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

// ── LockOverlay ──────────────────────────────────────────────
// Full-screen overlay shown when an app has hit its daily limit.
// Shows time remaining until midnight (when limits reset).

export default function LockOverlay({ app }) {
  const navigate = useNavigate();
  const [timeUntilReset, setTimeUntilReset] = useState('');

  // Calculate time until midnight (daily reset)
  useEffect(() => {
    const calcTimeLeft = () => {
      const now = new Date();
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight - now) / 1000));

      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      setTimeUntilReset(
        `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      );
    };

    calcTimeLeft();
    const interval = setInterval(calcTimeLeft, 1000);
    return () => clearInterval(interval);
  }, []);

  // Motivational messages based on overuse
  const message = useMemo(() => {
    const msgs = [
      `You've hit your ${app.name} limit for today. Time to take a break! 🌿`,
      `Daily limit reached. Your future self will thank you. 💪`,
      `${app.name} is locked. Go touch some grass! 🌱`,
      `Screen time limit hit. How about a walk? 🚶`,
    ];
    return msgs[Math.floor(Math.random() * msgs.length)];
  }, [app.name]);

  return (
    <div className="lock-overlay" role="alertdialog" aria-modal="true" aria-label="App Locked">
      <div className="lock-overlay-icon" aria-hidden="true">🔒</div>

      <h2>App Locked</h2>

      <p style={{ textAlign: 'center', maxWidth: 380, lineHeight: 1.7 }}>
        {message}
      </p>

      {/* App info */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '1rem 1.5rem',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '12px',
        }}
      >
        <span style={{ fontSize: '2rem' }}>{app.emoji}</span>
        <div>
          <div style={{ fontWeight: 600 }}>{app.name}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {app.limitMinutes} min daily limit reached
          </div>
        </div>
      </div>

      {/* Countdown to midnight reset */}
      <div className="lock-reset-info">
        🕛 Resets in <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{timeUntilReset}</strong>
      </div>

      <button
        id="lock-overlay-back-btn"
        className="btn btn-secondary"
        onClick={() => navigate('/apps')}
        style={{ marginTop: '0.5rem' }}
        aria-label="Go back to apps"
      >
        ← Back to Apps
      </button>
    </div>
  );
}
