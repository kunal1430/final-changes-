const ADMIN_SESSION_KEY = "exclusive_admin_session";

export const saveAdminSession = (adminUser) => {
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUser));
};

export const getAdminSession = () => {
  const storedSession = localStorage.getItem(ADMIN_SESSION_KEY);

  if (!storedSession) {
    return null;
  }

  try {
    return JSON.parse(storedSession);
  } catch {
    return null;
  }
};

export const isAdminAuthenticated = () => {
  return Boolean(getAdminSession());
};

export const clearAdminSession = () => {
  localStorage.removeItem(ADMIN_SESSION_KEY);
};