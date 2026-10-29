import { useState, useEffect } from 'react';
import { checkBackendHealth, checkMLServiceHealth } from '../services/api';

export function useHealthCheck() {
  const [backendStatus, setBackendStatus] = useState({ loading: true, online: false, data: null });
  const [mlStatus, setMlStatus] = useState({ loading: true, online: false, data: null });

  const pollServices = async () => {
    const backendResult = await checkBackendHealth();
    setBackendStatus({
      loading: false,
      online: backendResult.ok,
      data: backendResult.data || null,
      error: backendResult.error || null,
    });

    const mlResult = await checkMLServiceHealth();
    setMlStatus({
      loading: false,
      online: mlResult.ok,
      data: mlResult.data || null,
      error: mlResult.error || null,
    });
  };

  useEffect(() => {
    pollServices();
    const interval = setInterval(pollServices, 30000);
    return () => clearInterval(interval);
  }, []);

  return { backendStatus, mlStatus, refetch: pollServices };
}
