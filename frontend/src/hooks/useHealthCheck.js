import { useState, useEffect, useCallback } from 'react';
import { checkBackendHealth, checkMLServiceHealth } from '../services/api';

export function useHealthCheck() {
  const [backendStatus, setBackendStatus] = useState({ loading: true, online: false, data: null });
  const [mlStatus, setMlStatus] = useState({ loading: true, online: false, data: null });

  const pollServices = useCallback(async () => {
    const [backendResult, mlResult] = await Promise.all([
      checkBackendHealth(),
      checkMLServiceHealth(),
    ]);
    setBackendStatus({
      loading: false,
      online: backendResult.ok,
      data: backendResult.data || null,
      error: backendResult.error || null,
    });
    setMlStatus({
      loading: false,
      online: mlResult.ok,
      data: mlResult.data || null,
      error: mlResult.error || null,
    });
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [backendResult, mlResult] = await Promise.all([
        checkBackendHealth(),
        checkMLServiceHealth(),
      ]);
      if (!active) return;
      setBackendStatus({
        loading: false,
        online: backendResult.ok,
        data: backendResult.data || null,
        error: backendResult.error || null,
      });
      setMlStatus({
        loading: false,
        online: mlResult.ok,
        data: mlResult.data || null,
        error: mlResult.error || null,
      });
    })();
    const interval = setInterval(pollServices, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [pollServices]);

  return { backendStatus, mlStatus, refetch: pollServices };
}
