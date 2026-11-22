import 'dotenv/config';
import http from 'http';
import app from './app.js';
import { initWebSocketServer } from './services/websocketService.js';

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Initialize Real-Time WebSocket Server
initWebSocketServer(server);

server.listen(PORT, () => {
  console.log(`CareerPilot API server with WebSocket running on port ${PORT}`);
});
