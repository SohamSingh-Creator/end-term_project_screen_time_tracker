export const signup = async (email, password, displayName) => {
  const user = { uid: Date.now().toString(), email, displayName };
  localStorage.setItem('mockUser', JSON.stringify(user));
  window.dispatchEvent(new Event('authChange'));
  return user;
};

export const login = async (email, password) => {
  const user = { uid: 'mock-user-123', email, displayName: email.split('@')[0] };
  localStorage.setItem('mockUser', JSON.stringify(user));
  window.dispatchEvent(new Event('authChange'));
  return user;
};

export const logout = async () => {
  localStorage.removeItem('mockUser');
  window.dispatchEvent(new Event('authChange'));
};
