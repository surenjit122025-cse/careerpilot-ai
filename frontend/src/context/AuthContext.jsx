import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../services/api';

const AuthContext = createContext(null);

// oxlint-disable-next-line react/only-export-components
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
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('careerpilot_token')));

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

  // Fetch current user details on boot or manual refresh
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
    } catch {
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
      } catch {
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
    let active = true;
    const token = localStorage.getItem('careerpilot_token');
    if (!token) return undefined;

    (async () => {
      try {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const response = await apiClient.get('/auth/me');
        if (active && response.data && response.data.data) {
          setUser(response.data.data.user);
        }
      } catch {
        try {
          const refreshRes = await apiClient.post('/auth/refresh');
          if (active && refreshRes.data && refreshRes.data.data?.accessToken) {
            const newToken = refreshRes.data.data.accessToken;
            setAccessToken(newToken);
            localStorage.setItem('careerpilot_token', newToken);
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
            const meRes = await apiClient.get('/auth/me');
            if (active) setUser(meRes.data.data.user);
            return;
          }
        } catch {
          if (active) {
            setAccessToken(null);
            setUser(null);
            localStorage.removeItem('careerpilot_token');
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Sync accessToken state when Axios interceptor refreshes or expires the session
  useEffect(() => {
    const handleRefreshed = (event) => {
      const freshToken = event?.detail?.accessToken;
      if (freshToken) {
        setAccessToken(freshToken);
      }
    };
    const handleExpired = () => {
      setAccessToken(null);
      setUser(null);
    };

    window.addEventListener('careerpilot:token-refreshed', handleRefreshed);
    window.addEventListener('careerpilot:session-expired', handleExpired);
    return () => {
      window.removeEventListener('careerpilot:token-refreshed', handleRefreshed);
      window.removeEventListener('careerpilot:session-expired', handleExpired);
    };
  }, []);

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

  // Send Email OTP handler (passwordless LOGIN or VERIFY_EMAIL)
  const sendEmailOtp = async (email, purpose = 'LOGIN') => {
    const res = await apiClient.post('/auth/otp/send', { email, purpose });
    if (res.data?.success) {
      return res.data;
    }
    throw new Error(res.data?.message || 'Failed to send verification code');
  };

  // Verify Email OTP handler
  const verifyEmailOtp = async (email, otp, purpose = 'LOGIN') => {
    const res = await apiClient.post('/auth/otp/verify', { email, otp, purpose });
    if (res.data?.success && res.data?.data) {
      const { user: userData, accessToken: token } = res.data.data;
      setAccessToken(token);
      setUser(userData);
      localStorage.setItem('careerpilot_token', token);
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return userData;
    }
    throw new Error(res.data?.message || 'Invalid or expired verification code');
  };

  // Logout handler
  const logout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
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
    sendEmailOtp,
    verifyEmailOtp,
    logout,
    refreshUser: fetchCurrentUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
