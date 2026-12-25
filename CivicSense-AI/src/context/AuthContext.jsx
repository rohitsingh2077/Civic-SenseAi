import { createContext, useContext, useState } from 'react';
import { apiFetch } from '../api';

const AuthContext = createContext(null);

function getSavedUser() {
  if (!localStorage.getItem('civicsense_access_token')) return null;

  try {
    const savedUser = localStorage.getItem('civicsense_user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);
  const loading = false;

  const authenticate = async (email, password, officerOnly = false) => {
    const response = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const account = response.user;
    if (!account?.email || !account.unique_id) {
      throw new Error('The server returned an incomplete user profile.');
    }
    const role = ['ADMIN', 'OFFICER'].includes(account.role) ? 'admin' : undefined;

    if (officerOnly && role !== 'admin') {
      throw new Error('This account does not have officer access.');
    }

    const authenticatedUser = {
      uid: account.unique_id,
      email: account.email,
      displayName: account.name || account.email.split('@')[0],
      role,
      photoURL: null,
      xp: 0,
      level: role === 'admin' ? 'Admin' : 'Citizen',
      reportsCount: 0,
      verifiedCount: 0,
      badges: [],
      joinedAt: new Date().toISOString().split('T')[0],
      neighborhood: 'Your Neighborhood',
    };

    setUser(authenticatedUser);
    localStorage.setItem('civicsense_user', JSON.stringify(authenticatedUser));
    if (response.accessToken) {
      localStorage.setItem('civicsense_access_token', response.accessToken);
    }
    return authenticatedUser;
  };

  const loginWithEmail = (email, password) => authenticate(email, password);
  const loginAsOfficer = (email, password) => authenticate(email, password, true);

  const logout = () => {
    setUser(null);
    localStorage.removeItem('civicsense_user');
    localStorage.removeItem('civicsense_access_token');
  };

  const updateUserXP = (points) => {
    if (!user) return;
    const updated = { ...user, xp: user.xp + points, reportsCount: user.reportsCount + 1 };
    setUser(updated);
    localStorage.setItem('civicsense_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginWithEmail, loginAsOfficer, logout, updateUserXP }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
