import { useMemo } from 'react';
import { useApps } from '../context/AppsContext';

// ── useAppsData Hook ─────────────────────────────────────────
// Wraps AppsContext with additional memoized computed values
// for dashboard analytics and sorted display.

export function useAppsData() {
  const ctx = useApps();
  const { apps, sessions, totalScreenTimeToday, today } = ctx;

  // Most used app today
  const mostUsedApp = useMemo(() => {
    if (!apps.length) return null;
    return [...apps].sort((a, b) => (b.usedToday || 0) - (a.usedToday || 0))[0];
  }, [apps]);

  // Number of locked apps
  const lockedCount = useMemo(
    () => apps.filter((a) => a.isLocked).length,
    [apps]
  );

  // Total sessions today
  const sessionsToday = useMemo(
    () => sessions.filter((s) => s.date === today).length,
    [sessions, today]
  );

  // Apps sorted alphabetically for display
  const sortedApps = useMemo(
    () => [...apps].sort((a, b) => a.name.localeCompare(b.name)),
    [apps]
  );

  // Format seconds → human-readable string e.g. "1h 23m"
  const formatDuration = useMemo(() => (secs) => {
    if (!secs || secs === 0) return '0m';
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
    if (m > 0) return s > 0 ? `${m}m ${s}s` : `${m}m`;
    return `${s}s`;
  }, []);

  return {
    ...ctx,
    mostUsedApp,
    lockedCount,
    sessionsToday,
    sortedApps,
    formatDuration,
  };
}
