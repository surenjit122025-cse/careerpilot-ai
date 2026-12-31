import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';

let wss = null;
const clientsByUserId = new Map(); // userId -> Set<WebSocket>
const clientsByRole = new Map();   // role -> Set<WebSocket>
const rooms = new Map();           // roomName -> Set<WebSocket>

/**
 * Parses query params from URL
 */
function parseQueryParams(urlStr) {
  try {
    const parsed = new URL(urlStr, 'http://localhost');
    const token = parsed.searchParams.get('token');
    return { token };
  } catch {
    return {};
  }
}

/**
 * Initializes WebSocket Server on the HTTP server instance
 */
export function initWebSocketServer(server) {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('error', (err) => {
    logger.error('WebSocket server error', { code: err.code, message: err.message });
  });

  wss.on('connection', (ws, req) => {
    const { token } = parseQueryParams(req.url);
    let authenticatedUser = null;

    if (token) {
      try {
        const decoded = jwt.verify(token, config.jwt.secret);
        authenticatedUser = decoded;
      } catch (err) {
        logger.warn('WebSocket connection token invalid', { error: err.message });
      }
    }

    const userId = authenticatedUser?.id || authenticatedUser?.userId || `guest-${Math.random().toString(36).substring(2, 9)}`;
    const role = authenticatedUser?.role ? String(authenticatedUser.role).toUpperCase() : 'GUEST';

    ws.userId = userId;
    ws.role = role;
    ws.isAuthenticated = Boolean(authenticatedUser);
    ws.currentRoom = null;
    ws.isAlive = true;

    // Register into client maps
    if (!clientsByUserId.has(userId)) {
      clientsByUserId.set(userId, new Set());
    }
    clientsByUserId.get(userId).add(ws);

    if (!clientsByRole.has(role)) {
      clientsByRole.set(role, new Set());
    }
    clientsByRole.get(role).add(ws);

    // Send connection established confirmation
    sendToSocket(ws, 'connection:ready', {
      userId,
      role,
      serverTime: new Date().toISOString(),
      features: ['notifications', 'live_interviews', 'recruiter_tracking'],
    });

    logger.info('WebSocket client connected', { userId, role });

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (raw) => {
      try {
        const packet = JSON.parse(raw.toString());
        const { event, data } = packet;

        switch (event) {
          case 'ping':
            sendToSocket(ws, 'pong', { time: Date.now() });
            break;

          case 'auth:identify': {
            if (data?.token) {
              try {
                const dec = jwt.verify(data.token, config.jwt.secret);
                if (ws.userId && clientsByUserId.has(ws.userId)) {
                  clientsByUserId.get(ws.userId).delete(ws);
                  if (clientsByUserId.get(ws.userId).size === 0) clientsByUserId.delete(ws.userId);
                }
                if (ws.role && clientsByRole.has(ws.role)) {
                  clientsByRole.get(ws.role).delete(ws);
                  if (clientsByRole.get(ws.role).size === 0) clientsByRole.delete(ws.role);
                }
                ws.userId = dec.id || dec.userId;
                ws.role = (dec.role || 'STUDENT').toUpperCase();
                ws.isAuthenticated = true;
                if (!clientsByUserId.has(ws.userId)) clientsByUserId.set(ws.userId, new Set());
                clientsByUserId.get(ws.userId).add(ws);
                if (!clientsByRole.has(ws.role)) clientsByRole.set(ws.role, new Set());
                clientsByRole.get(ws.role).add(ws);
                sendToSocket(ws, 'auth:success', { userId: ws.userId, role: ws.role });
              } catch {
                sendToSocket(ws, 'auth:error', { message: 'Invalid token' });
              }
            }
            break;
          }

          // Live Interview Room handling
          case 'interview:join': {
            const roomId = data?.interviewId || 'default-session';
            if (ws.currentRoom && rooms.has(ws.currentRoom)) {
              rooms.get(ws.currentRoom).delete(ws);
            }
            ws.currentRoom = roomId;
            if (!rooms.has(roomId)) {
              rooms.set(roomId, new Set());
            }
            rooms.get(roomId).add(ws);

            sendToSocket(ws, 'interview:joined', {
              roomId,
              status: 'LIVE_CONNECTED',
              timestamp: new Date().toISOString(),
            });

            broadcastToRoom(roomId, 'interview:participant_joined', {
              userId: ws.userId,
              role: ws.role,
              participantCount: rooms.get(roomId).size,
            }, ws);
            break;
          }

          case 'interview:answer_stream': {
            const roomId = ws.currentRoom;
            if (!roomId) return;

            // Broadcast user's response chunk/text
            broadcastToRoom(roomId, 'interview:user_response', {
              userId: ws.userId,
              text: data?.text,
              isFinal: data?.isFinal,
              timestamp: new Date().toISOString(),
            });

            // Simulate real-time AI evaluation feedback
            if (data?.isFinal) {
              setTimeout(() => {
                broadcastToRoom(roomId, 'interview:ai_evaluation', {
                  clarityScore: Math.floor(82 + Math.random() * 16),
                  technicalDepth: Math.floor(80 + Math.random() * 18),
                  confidenceScore: Math.floor(85 + Math.random() * 14),
                  feedback: 'Strong structured answer following the STAR methodology. Concrete metrics provided.',
                  followUpQuestion: 'How would you architect this solution to handle sudden 10x traffic spikes?',
                  timestamp: new Date().toISOString(),
                });
              }, 600);
            }
            break;
          }

          // Recruiter Live Applicant Subscription (requires authenticated RECRUITER or ADMIN JWT)
          case 'recruiter:subscribe_live': {
            if (!ws.isAuthenticated || !['RECRUITER', 'ADMIN'].includes(ws.role)) {
              sendToSocket(ws, 'auth:error', { message: 'Recruiter authentication required for live applicant stream' });
              break;
            }
            if (!clientsByRole.has('RECRUITER')) clientsByRole.set('RECRUITER', new Set());
            clientsByRole.get('RECRUITER').add(ws);
            sendToSocket(ws, 'recruiter:subscribed', { active: true });
            break;
          }

          default:
            logger.info('WebSocket unknown packet event', { event });
        }
      } catch (err) {
        logger.error('WebSocket message parsing error', { error: err.message });
      }
    });

    ws.on('close', () => {
      if (ws.userId && clientsByUserId.has(ws.userId)) {
        clientsByUserId.get(ws.userId).delete(ws);
        if (clientsByUserId.get(ws.userId).size === 0) clientsByUserId.delete(ws.userId);
      }
      if (ws.role && clientsByRole.has(ws.role)) {
        clientsByRole.get(ws.role).delete(ws);
        if (clientsByRole.get(ws.role).size === 0) clientsByRole.delete(ws.role);
      }
      if (ws.currentRoom && rooms.has(ws.currentRoom)) {
        rooms.get(ws.currentRoom).delete(ws);
        if (rooms.get(ws.currentRoom).size === 0) rooms.delete(ws.currentRoom);
      }
      logger.info('WebSocket client disconnected', { userId: ws.userId });
    });
  });

  // Heartbeat interval to prune dead sockets
  const interval = setInterval(() => {
    if (!wss) return;
    wss.clients.forEach((ws) => {
      if (ws.isAlive === false) return ws.terminate();
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on('close', () => {
    clearInterval(interval);
  });

  return wss;
}

function sendToSocket(ws, event, data) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ event, data }));
  }
}

/**
 * Broadcast event to a specific user across all their connected tabs/devices
 */
export function broadcastToUser(userId, event, data) {
  const sockets = clientsByUserId.get(userId);
  if (!sockets) return 0;
  let count = 0;
  sockets.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ event, data }));
      count++;
    }
  });
  return count;
}

/**
 * Broadcast event to all connected users with a given role (e.g. 'RECRUITER')
 */
export function broadcastToRole(role, event, data) {
  const sockets = clientsByRole.get(role);
  if (!sockets) return 0;
  let count = 0;
  sockets.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ event, data }));
      count++;
    }
  });
  return count;
}

/**
 * Broadcast to all participants in a live room (e.g. live interview session)
 */
export function broadcastToRoom(roomName, event, data, excludeSocket = null) {
  const sockets = rooms.get(roomName);
  if (!sockets) return 0;
  let count = 0;
  sockets.forEach((ws) => {
    if (ws !== excludeSocket && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ event, data }));
      count++;
    }
  });
  return count;
}
