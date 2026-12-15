import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const KEY = 'truvox_user';

// Demo users. Replace login() with a real JWT/OTP call when the backend is ready.
const DEMO_USERS = {
  OC: { id: 'USR-OC-1', name: 'Insp. Farhan Karim', sub: 'Officer in Charge', role: 'OC' },
  CITIZEN: { id: 'USR-C-1', name: 'Demo Citizen', sub: 'Citizen', role: 'CITIZEN' },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
  });

  const login = (role) => {
    const u = DEMO_USERS[role];
    localStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
  };
  const logout = () => {
    localStorage.removeItem(KEY);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
