import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext(null);

function resolveWebSocketUrl(token) {
  const explicitWsUrl = import.meta.env.VITE_WS_URL;
  const apiBase = import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:5000/api`;

  let wsBase;
  if (explicitWsUrl) {
    wsBase = explicitWsUrl.replace(/\/+$/, '');
  } else {
    try {
      const parsed = new URL(apiBase, window.location.origin);
      const wsProtocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
      const basePath = parsed.pathname.replace(/\/api\/?$/, '');
      wsBase = `${wsProtocol}//${parsed.host}${basePath}/ws`;
    } catch {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      wsBase = `${wsProtocol}//${window.location.hostname}:5000/ws`;
    }
  }

  return token ? `${wsBase}?token=${encodeURIComponent(token)}` : wsBase;
}

export function WebSocketProvider({ children }) {
  const { user, accessToken } = useAuth();
  const [connected, setConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(null);
  const [liveApplicants, setLiveApplicants] = useState([]);
  const [lastEvent, setLastEvent] = useState(null);

  const socketRef = useRef(null);
  const listenersRef = useRef(new Map());
  const reconnectTimeoutRef = useRef(null);

  // Subscribe to custom socket events
  const subscribe = useCallback((event, callback) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, new Set());
    }
    listenersRef.current.get(event).add(callback);
    return () => {
      listenersRef.current.get(event)?.delete(callback);
    };
  }, []);

  // Send packet to server
  const send = useCallback((event, data = {}) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ event, data }));
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    let isMounted = true;

    function connect() {
      if (socketRef.current && (socketRef.current.readyState === WebSocket.OPEN || socketRef.current.readyState === WebSocket.CONNECTING)) {
        return;
      }

      const token = accessToken || localStorage.getItem('careerpilot_token') || '';
      const role = user?.role || '';
      const wsUrl = resolveWebSocketUrl(token);

      try {
        const ws = new WebSocket(wsUrl);
        socketRef.current = ws;

        ws.onopen = () => {
          if (!isMounted) return;
          setConnected(true);
          // Heartbeat ping
          ws.send(JSON.stringify({ event: 'ping', data: { time: Date.now() } }));

          if (role === 'RECRUITER') {
            ws.send(JSON.stringify({ event: 'recruiter:subscribe_live', data: {} }));
          }
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const packet = JSON.parse(event.data);
            const { event: evtName, data } = packet;

            setLastEvent({ event: evtName, data, timestamp: Date.now() });

            // Built-in handlers
            if (evtName === 'notification:unread_count') {
              setUnreadCount(data.unread_count);
            } else if (evtName === 'notification:new') {
              toast.custom((t) => (
                <div
                  className={`${
                    t.visible ? 'animate-enter' : 'animate-leave'
                  } max-w-md w-full bg-slate-900 border border-indigo-500/40 shadow-2xl rounded-2xl pointer-events-auto flex p-4 ring-1 ring-black ring-opacity-5`}
                >
                  <div className="flex-1 w-0">
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                      🔔 Live Notification
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {data.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400 line-clamp-2">
                      {data.message}
                    </p>
                  </div>
                </div>
              ), { duration: 4500, position: 'top-right' });
            } else if (evtName === 'applicant:new' || evtName === 'applicant:status_change') {
              setLiveApplicants((prev) => [data, ...prev.slice(0, 19)]);
              if (user?.role === 'RECRUITER') {
                toast(`Candidate update: ${data.company_name || 'Application'} status ${data.status || 'received'}`, {
                  icon: '⚡',
                  style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #3b82f6' },
                });
              }
            }

            // Dispatch to registered event subscribers
            const callbacks = listenersRef.current.get(evtName);
            if (callbacks) {
              callbacks.forEach((cb) => {
                try {
                  cb(data);
                } catch (e) {
                  console.error('WebSocket subscriber error', e);
                }
              });
            }
          } catch (err) {
            console.error('Error parsing WebSocket payload', err);
          }
        };

        ws.onclose = () => {
          if (!isMounted) return;
          setConnected(false);
          // Try to reconnect with backoff
          reconnectTimeoutRef.current = setTimeout(connect, 3000);
        };

        ws.onerror = () => {
          if (!isMounted) return;
          setConnected(false);
        };
      } catch (err) {
        console.warn('WebSocket connection attempt failed', err);
      }
    }

    connect();

    return () => {
      isMounted = false;
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [user, accessToken]);

  return (
    <WebSocketContext.Provider
      value={{
        connected,
        unreadCount,
        liveApplicants,
        lastEvent,
        subscribe,
        send,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
}

// oxlint-disable-next-line react/only-export-components
export function useWebSocket() {
  const ctx = useContext(WebSocketContext);
  if (!ctx) {
    return {
      connected: false,
      unreadCount: null,
      liveApplicants: [],
      lastEvent: null,
      subscribe: () => () => {},
      send: () => false,
    };
  }
  return ctx;
}
