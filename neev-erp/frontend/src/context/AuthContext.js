// frontend/src/context/AuthContext.js
// Provides user + token to the whole app

import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // checking stored token

  // On app load: restore session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('neev_user');
    const token  = localStorage.getItem('neev_token');
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token, user: u } = res.data;
    localStorage.setItem('neev_token', token);
    localStorage.setItem('neev_user',  JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('neev_token');
    localStorage.removeItem('neev_user');
    setUser(null);
  };

  // Check if logged-in user has a specific permission
  const can = (module, right) => {
    if (!user) return false;
    const perms = user.permissions || {};
    return (perms[module] || []).includes(right);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, can, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
