import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { useAuth } from './AuthContext';
import {
  getApps,
  addApp as addAppSvc,
  updateApp as updateAppSvc,
  deleteApp as deleteAppSvc,
} from '../services/appService';
import {
  getSessionsForUser,
  addSession as addSessionSvc,
} from '../services/sessionService';

// ── Apps Context ─────────────────────────────────────────────
// Manages the user's registered apps and session history globally.
// Provides CRUD operations and derived (memoized) computed data.

const AppsContext = createContext(null);

export function AppsProvider({ children }) {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);
  const [error, setError] = useState(null);

  // Fetch apps + sessions whenever the authed user changes
  const fetchData = useCallback(async () => {
    if (!user) {
      setApps([]);
      setSessions([]);
      setLoadingApps(false);
      return;
    }
    try {
      setLoadingApps(true);
      const [appsData, sessionsData] = await Promise.all([
        getApps(user.uid),
        getSessionsForUser(user.uid),
      ]);
      setApps(appsData);
      setSessions(sessionsData);
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError(err.message);
    } finally {
      setLoadingApps(false);
    }
  }, [user]);

  // Side effect: refetch on user change
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── CRUD Operations (Lifting State Up pattern) ────────────

  const addApp = useCallback(
    async (data) => {
      const id = await addAppSvc(user.uid, data);
      const newApp = { id, uid: user.uid, ...data, usedToday: 0 };
      setApps((prev) => [...prev, newApp]);
      return id;
    },
    [user]
  );

  const updateApp = useCallback(async (id, data) => {
    await updateAppSvc(id, data);
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, ...data } : a)));
  }, []);

  const deleteApp = useCallback(async (id) => {
    await deleteAppSvc(id);
    setApps((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addSession = useCallback(
    async (appId, appName, emoji, duration) => {
      await addSessionSvc(user.uid, appId, appName, emoji, duration);

      // Optimistic update: bump usedToday on matching app
      setApps((prev) =>
        prev.map((a) =>
          a.id === appId
            ? { ...a, usedToday: (a.usedToday || 0) + duration }
            : a
        )
      );

      // Log session locally
      const session = {
        id: Date.now().toString(),
        uid: user.uid,
        appId,
        appName,
        emoji,
        duration,
        date: new Date().toISOString().split('T')[0],
      };
      setSessions((prev) => [session, ...prev]);
    },
    [user]
  );

  // ── Computed / Memoized Values ────────────────────────────

  // Today's string in YYYY-MM-DD
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  // Total seconds used today across all apps
  const totalScreenTimeToday = useMemo(() => {
    return sessions
      .filter((s) => s.date === today)
      .reduce((sum, s) => sum + (s.duration || 0), 0);
  }, [sessions, today]);

  // Per-app usage aggregated from sessions for today
  const usageMap = useMemo(() => {
    const map = {};
    sessions
      .filter((s) => s.date === today)
      .forEach((s) => {
        map[s.appId] = (map[s.appId] || 0) + s.duration;
      });
    return map;
  }, [sessions, today]);

  // Apps enriched with today's usage + locked status
  const enrichedApps = useMemo(() => {
    return apps.map((app) => {
      const usedSeconds = usageMap[app.id] || 0;
      const limitSeconds = (app.limitMinutes || 0) * 60;
      const isLocked = limitSeconds > 0 && usedSeconds >= limitSeconds;
      return { ...app, usedToday: usedSeconds, isLocked };
    });
  }, [apps, usageMap]);

  return (
    <AppsContext.Provider
      value={{
        apps: enrichedApps,
        sessions,
        loadingApps,
        error,
        totalScreenTimeToday,
        today,
        addApp,
        updateApp,
        deleteApp,
        addSession,
        refreshData: fetchData,
      }}
    >
      {children}
    </AppsContext.Provider>
  );
}

export function useApps() {
  const ctx = useContext(AppsContext);
  if (!ctx) throw new Error('useApps must be used inside AppsProvider');
  return ctx;
}
