import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { AuthContext } from './authContextValue';

const safeGetStorage = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage access errors in restricted iframes
  }
};

const safeRemoveStorage = (key) => {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors in restricted iframes
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = safeGetStorage('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => safeGetStorage('token') || null);
  const [loading, setLoading] = useState(false);

  // Persist auth state to localStorage whenever it changes
  useEffect(() => {
    if (token && user) {
      safeSetStorage('token', token);
      safeSetStorage('user', JSON.stringify(user));
    } else {
      safeRemoveStorage('token');
      safeRemoveStorage('user');
    }
  }, [token, user]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setToken(data.token);
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      setToken(data.token);
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const googleLogin = useCallback(async (credential) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/google', { credential });
      setToken(data.token);
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Google login failed',
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const isAuthenticated = Boolean(token && user);
  const isAdmin = user?.role === 'Admin';

  return (
    <AuthContext.Provider
      value={{ user, token, loading, isAuthenticated, isAdmin, login, register, googleLogin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
