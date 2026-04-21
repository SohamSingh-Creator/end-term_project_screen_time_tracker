const getLocalApps = () => JSON.parse(localStorage.getItem('mockApps') || '[]');
const setLocalApps = (apps) => localStorage.setItem('mockApps', JSON.stringify(apps));

export const getApps = async (uid) => {
  const apps = getLocalApps();
  return apps.filter(a => a.uid === uid);
};

export const addApp = async (uid, data) => {
  const apps = getLocalApps();
  const id = Date.now().toString();
  const newApp = { id, uid, ...data, createdAt: new Date().toISOString() };
  apps.push(newApp);
  setLocalApps(apps);
  return id;
};

export const updateApp = async (id, data) => {
  const apps = getLocalApps();
  const index = apps.findIndex(a => a.id === id);
  if (index !== -1) {
    apps[index] = { ...apps[index], ...data };
    setLocalApps(apps);
  }
};

export const deleteApp = async (id) => {
  const apps = getLocalApps();
  setLocalApps(apps.filter(a => a.id !== id));
};
