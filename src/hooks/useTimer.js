import { useState, useRef, useCallback, useEffect } from 'react';

// ── useTimer Hook ────────────────────────────────────────────
// A countdown timer hook for tracking session screen time.
//
// Uses:
//   - useRef  → stores interval ID (doesn't cause re-render)
//   - useState → elapsed seconds & running state
//   - useCallback → stable references for start/pause/reset/stop
//   - useEffect  → cleanup interval on unmount
//
// @param {number} limitSeconds - Total time allowed in seconds
// @returns timer state + controls

export function useTimer(limitSeconds) {
  const [elapsed, setElapsed] = useState(0);      // seconds used so far
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);               // holds the interval ID

  // Clear interval helper
  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Start / resume the timer
  const start = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
  }, [isRunning]);

  // Pause the timer (keeps elapsed value)
  const pause = useCallback(() => {
    clearTimer();
    setIsRunning(false);
  }, [clearTimer]);

  // Reset to zero
  const reset = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    setElapsed(0);
  }, [clearTimer]);

  // Auto-stop when limit is reached
  useEffect(() => {
    if (limitSeconds > 0 && elapsed >= limitSeconds) {
      clearTimer();
      setIsRunning(false);
    }
  }, [elapsed, limitSeconds, clearTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  // Derived values
  const timeLeft = Math.max(0, limitSeconds - elapsed);
  const percentUsed = limitSeconds > 0 ? Math.min(100, (elapsed / limitSeconds) * 100) : 0;
  const isExpired = limitSeconds > 0 && elapsed >= limitSeconds;

  // Format seconds → "MM:SS" or "H:MM:SS"
  const formatTime = useCallback((secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, []);

  return {
    elapsed,
    timeLeft,
    isRunning,
    isExpired,
    percentUsed,
    start,
    pause,
    reset,
    formatTime,
  };
}
