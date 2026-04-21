const getLocalSessions = () => JSON.parse(localStorage.getItem('mockSessions') || '[]');
const setLocalSessions = (sessions) => localStorage.setItem('mockSessions', JSON.stringify(sessions));

export const addSession = async (uid, appId, appName, emoji, duration) => {
  const sessions = getLocalSessions();
  sessions.push({
    id: Date.now().toString(),
    uid,
    appId,
    appName,
    emoji,
    duration,
    date: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString()
  });
  setLocalSessions(sessions);
};

export const getSessionsForUser = async (uid) => {
  const sessions = getLocalSessions();
  return sessions
    .filter(s => s.uid === uid)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};






