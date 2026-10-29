import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem('careerpilot_token') || null);
  const [loading, setLoading] = useState(true);

  // Set default auth header whenever token changes
  useEffect(() => {
    if (accessToken) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      localStorage.setItem('careerpilot_token', accessToken);
    } else {
      delete apiClient.defaults.headers.common['Authorization'];
      localStorage.removeItem('careerpilot_token');
    }
  }, [accessToken]);

  // Fetch current user details on boot if token exists
  const fetchCurrentUser = useCallback(async () => {
    const token = localStorage.getItem('careerpilot_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const response = await apiClient.get('/auth/me');
      if (response.data && response.data.data) {
        setUser(response.data.data.user);
      }
    } catch (err) {
      // If access token expired, try refreshing
      try {
        const refreshRes = await apiClient.post('/auth/refresh');
        if (refreshRes.data && refreshRes.data.data?.accessToken) {
          const newToken = refreshRes.data.data.accessToken;
          setAccessToken(newToken);
          localStorage.setItem('careerpilot_token', newToken);
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
          const meRes = await apiClient.get('/auth/me');
          setUser(meRes.data.data.user);
          setLoading(false);
          return;
        }
      } catch (refreshErr) {
        // Refresh also failed, clear session
        setAccessToken(null);
        setUser(null);
        localStorage.removeItem('careerpilot_token');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Login handler
  const login = async (email, password) => {
    const res = await apiClient.post('/auth/login', { email, password });
    if (res.data?.success && res.data?.data) {
      const { user: userData, accessToken: token } = res.data.data;
      setAccessToken(token);
      setUser(userData);
      localStorage.setItem('careerpilot_token', token);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return userData;
    }
    throw new Error(res.data?.message || 'Login failed');
  };

  // Register handler
  const register = async (formData) => {
    const res = await apiClient.post('/auth/register', formData);
    if (res.data?.success && res.data?.data) {
      const { user: userData, accessToken: token } = res.data.data;
      setAccessToken(token);
      setUser(userData);
      localStorage.setItem('careerpilot_token', token);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return userData;
    }
    throw new Error(res.data?.message || 'Registration failed');
  };

  // Logout handler
  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (err) {
      // Ignore network errors on logout
    } finally {
      setAccessToken(null);
      setUser(null);
      localStorage.removeItem('careerpilot_token');
      delete apiClient.defaults.headers.common['Authorization'];
    }
  };

  const value = {
    user,
    accessToken,
    loading,
    login,
    register,
    logout,
    refreshUser: fetchCurrentUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
