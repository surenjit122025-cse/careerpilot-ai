import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { initWebSocketServer } from './services/websocketService.js';

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Initialize Real-Time WebSocket Server
const wss = initWebSocketServer(server);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the existing process using port ${PORT} or set a different PORT in .env.`);
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, () => {
  console.log(`CareerPilot API server with WebSocket running on port ${PORT}`);
});

const shutdown = () => {
  wss?.close();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
