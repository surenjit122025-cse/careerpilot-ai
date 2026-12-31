import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import ProtectedRoute from '../components/ProtectedRoute';
import { apiClient } from '../services/api';
import { runJavaScriptInSandbox } from '../utils/codeSandbox';
import * as AuthContextModule from '../context/AuthContext';

describe('Security, Auth Interceptor & Sandbox Flows', () => {
  beforeEach(() => {
    localStorage.clear();
    delete apiClient.defaults.headers.common['Authorization'];
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('redirects unauthenticated users in ProtectedRoute to /login', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: null,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['STUDENT']}>
                <div>Student Secret</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Screen</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Student Secret')).not.toBeInTheDocument();
  });

  it('renders 403 Access Denied when user role does not match allowedRoles', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 'u-1', role: 'STUDENT' },
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['RECRUITER']}>
          <div>Recruiter Portal</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText(/Access Denied \(403\)/i)).toBeInTheDocument();
    expect(screen.queryByText('Recruiter Portal')).not.toBeInTheDocument();
  });

  it('renders protected content when role matches allowedRoles', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      user: { id: 'u-2', role: 'RECRUITER' },
      loading: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['RECRUITER', 'ADMIN']}>
          <div>Recruiter Portal</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText('Recruiter Portal')).toBeInTheDocument();
  });

  it('automatically refreshes access token on 401 and retries original request', async () => {
    localStorage.setItem('careerpilot_token', 'expired-token');

    const postSpy = vi.spyOn(axios, 'post').mockResolvedValue({
      data: { success: true, data: { accessToken: 'fresh-jwt-token' } },
    });

    let callCount = 0;
    const originalAdapter = apiClient.defaults.adapter;
    apiClient.defaults.adapter = async (cfg) => {
      callCount += 1;
      if (callCount === 1) {
        const err = new Error('Unauthorized');
        err.config = cfg;
        err.response = { status: 401, data: { code: 'TOKEN_EXPIRED' } };
        throw err;
      }
      return {
        data: { success: true, data: { ok: true } },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: cfg,
      };
    };

    try {
      const response = await apiClient.get('/profile');
      expect(response.data.data.ok).toBe(true);
      expect(postSpy).toHaveBeenCalledTimes(1);
      expect(localStorage.getItem('careerpilot_token')).toBe('fresh-jwt-token');
    } finally {
      apiClient.defaults.adapter = originalAdapter;
    }
  });

  it('clears token and dispatches session-expired when refresh fails', async () => {
    localStorage.setItem('careerpilot_token', 'stale-token');
    const expiredListener = vi.fn();
    window.addEventListener('careerpilot:session-expired', expiredListener);

    vi.spyOn(axios, 'post').mockRejectedValue(new Error('Refresh invalid'));

    const originalAdapter = apiClient.defaults.adapter;
    apiClient.defaults.adapter = async (cfg) => {
      const err = new Error('Unauthorized');
      err.config = cfg;
      err.response = { status: 401, data: { code: 'UNAUTHORIZED' } };
      throw err;
    };

    try {
      await expect(apiClient.get('/profile')).rejects.toThrow();
      expect(localStorage.getItem('careerpilot_token')).toBeNull();
      expect(expiredListener).toHaveBeenCalledTimes(1);
    } finally {
      window.removeEventListener('careerpilot:session-expired', expiredListener);
      apiClient.defaults.adapter = originalAdapter;
    }
  });

  it('rejects empty code gracefully in runJavaScriptInSandbox', async () => {
    const res = await runJavaScriptInSandbox('   ');
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Write some JavaScript/i);
  });
});
