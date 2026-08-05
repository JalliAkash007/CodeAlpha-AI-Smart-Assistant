import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for stored credentials on load
  useEffect(() => {
    const loadStoredAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Optionally fetch fresh profile data in background to verify token
        try {
          const res = await api.auth.getProfile();
          if (res.success) {
            setUser(res.username ? { _id: res._id, username: res.username, email: res.email } : JSON.parse(storedUser));
            localStorage.setItem('user', JSON.stringify(res));
          }
        } catch (err) {
          console.error('Failed to validate token on load:', err);
          logout();
        }
      }
      setLoading(false);
    };

    loadStoredAuth();

    // Listen to global logout event triggered by API client on 401s
    const handleGlobalLogout = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth-logout', handleGlobalLogout);
    return () => window.removeEventListener('auth-logout', handleGlobalLogout);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.auth.login({ email, password });
      if (res.success && res.token) {
        localStorage.setItem('token', res.token);
        const userData = { _id: res._id, username: res.username, email: res.email };
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(res.token);
        setUser(userData);
        return res;
      }
      throw new Error('Authentication failed');
    } catch (err) {
      throw err;
    }
  };

  const register = async (username, email, password) => {
    try {
      const res = await api.auth.register({ username, email, password });
      if (res.success && res.token) {
        localStorage.setItem('token', res.token);
        const userData = { _id: res._id, username: res.username, email: res.email };
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(res.token);
        setUser(userData);
        return res;
      }
      throw new Error('Registration failed');
    } catch (err) {
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (username, email) => {
    try {
      const res = await api.auth.updateProfile({ username, email });
      if (res.success) {
        const userData = { _id: res._id, username: res.username, email: res.email };
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        if (res.token) {
          localStorage.setItem('token', res.token);
          setToken(res.token);
        }
        return res;
      }
    } catch (err) {
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
