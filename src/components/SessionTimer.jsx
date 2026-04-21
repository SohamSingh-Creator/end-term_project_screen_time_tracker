import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimer } from '../hooks/useTimer';

// SVG ring dimensions
const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// ── SessionTimer ─────────────────────────────────────────────
// Displays a circular SVG countdown ring for the active session.
// Props:
//   app      - the app object (name, emoji, limitMinutes)
//   onStop   - callback(elapsedSeconds) when session ends

export default function SessionTimer({ app, onStop }) {
  const limitSeconds = (app.limitMinutes || 0) * 60;
  const { elapsed, timeLeft, isRunning, isExpired, percentUsed, start, pause, reset, formatTime } =
    useTimer(limitSeconds);

  const navigate = useNavigate();

  // Stroke color & class based on remaining %
  const ringClass = useMemo(() => {
    const pctLeft = 100 - percentUsed;
    if (pctLeft <= 15) return 'timer-ring-danger';
    if (pctLeft <= 40) return 'timer-ring-warning';
    return 'timer-ring-safe';
  }, [percentUsed]);

  // SVG dash offset for progress ring
  const dashOffset = useMemo(() => {
    const progress = 1 - percentUsed / 100;
    return CIRCUMFERENCE * progress;
  }, [percentUsed]);

  const handleStop = () => {
    pause();
    if (elapsed > 0) {
      onStop(elapsed);
    } else {
      navigate(-1);
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      {/* App icon + name */}
      <span className="timer-emoji" role="img" aria-label={app.name}>{app.emoji}</span>
      <div className="timer-app-name">{app.name}</div>
      <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: 0 }}>
        Daily limit: {app.limitMinutes} min
      </p>

      {/* SVG Circular Ring */}
      <div className="timer-ring-wrap">
        <svg
          className="timer-ring-svg"
          width="220"
          height="220"
          viewBox="0 0 220 220"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          {/* Background track */}
          <circle
            className="timer-ring-bg"
            cx="110"
            cy="110"
            r={RADIUS}
            strokeWidth="10"
          />
          {/* Progress ring */}
          <circle
            className={`timer-ring-fill ${ringClass}`}
            cx="110"
            cy="110"
            r={RADIUS}
            strokeWidth="10"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>

        {/* Center text */}
        <div className="timer-center-text">
          <span
            className="timer-time"
            style={{ color: isExpired ? 'var(--danger)' : 'var(--text-primary)' }}
          >
            {isExpired ? '00:00' : formatTime(timeLeft)}
          </span>
          <span className="timer-label">
            {isExpired ? 'Limit Reached' : isRunning ? 'Remaining' : 'Paused'}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {formatTime(elapsed)} elapsed
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="timer-controls">
        {!isExpired && (
          <>
            {isRunning ? (
              <button
                id="timer-pause-btn"
                className="btn btn-secondary btn-lg"
                onClick={pause}
                aria-label="Pause timer"
              >
                ⏸ Pause
              </button>
            ) : (
              <button
                id="timer-start-btn"
                className="btn btn-primary btn-lg"
                onClick={start}
                aria-label="Start timer"
              >
                ▶ {elapsed > 0 ? 'Resume' : 'Start'}
              </button>
            )}
          </>
        )}
        <button
          id="timer-reset-btn"
          className="btn btn-ghost"
          onClick={reset}
          aria-label="Reset timer"
          data-tooltip="Reset"
        >
          🔄
        </button>
        <button
          id="timer-stop-btn"
          className="btn btn-danger btn-lg"
          onClick={handleStop}
          aria-label="Stop session and save"
        >
          ⏹ Stop & Save
        </button>
      </div>
    </div>
  );
}
